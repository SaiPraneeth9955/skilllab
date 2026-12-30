import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function open(page: Page) {
  await page.goto("/exercises/toolbar");
  await expect(page.locator(".cm-content")).toBeVisible();
}
async function edit(page: Page, code: string) {
  await page.locator(".cm-content").click();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.insertText(code);
}
const solution = ".toolbar {display:flex; gap:16px}";
test("E01–05 · catalog, search, filters and direct navigation", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Learning paths", level: 1 }),
  ).toBeVisible();
  await page.getByRole("searchbox").fill("Flexbox");
  await page.getByRole("button", { name: "HTML", exact: true }).click();
  await page.getByText("Clear filters").click();
  await page.goto("/lessons/toolbar");
  await page.getByText("Next →").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Grid tracks",
  );
  await page.goBack();
  await page.getByText("Practice this lesson →").click();
  await expect(page.locator(".cm-content")).toBeVisible();
  await page.goto("/lessons/absent");
  await page.getByText("Return to learning paths").click();
});
test("E06–15 · preview, feedback, progress and reset", async ({ page }) => {
  await open(page);
  await page.getByText("Run ▶").click();
  await expect(page.frameLocator("iframe").getByText("Save")).toBeVisible();
  await page.getByText("Check solution").click();
  await expect(page.getByText("1 of 2 checks passed")).toBeVisible();
  await page.getByText("Hint 1 of 2").click();
  await edit(page, solution);
  await page.getByText("Check solution").click();
  await expect(page.getByText("2 of 2 checks passed")).toBeVisible();
  await expect(page.getByText("Attempt saved.")).toBeVisible();
  await expect(page.getByText("1 of 4 exercises complete")).toBeVisible();
  await expect(page.getByText(/^Saved /)).toBeVisible();
  await page.reload();
  await expect(page.locator(".cm-content")).toContainText("16px");
  await page.getByText("Reset", { exact: true }).click();
  await page.getByText("Cancel", { exact: true }).click();
  await expect(page.locator(".cm-content")).toContainText("16px");
  await page.getByText("Reset", { exact: true }).click();
  await page.getByText("Restore starter").click();
  await expect(page.locator(".cm-content")).toContainText("12px");
});
test("E16 · interrupted autosave recovers after retry", async ({ page }) => {
  await open(page);
  await page.route("**/api/v1/drafts/toolbar", (route) => route.abort(), {
    times: 1,
  });
  await edit(page, solution);
  await expect(page.getByText("Retry save")).toBeVisible();
  await page.getByText("Retry save").click();
  await expect(page.getByText(/^Saved /)).toBeVisible();
  await page.reload();
  await expect(page.locator(".cm-content")).toContainText("16px");
});
test("E17 · malformed local draft is recoverable", async ({ page }) => {
  await open(page);
  const guest = await page.evaluate(
    async () =>
      (
        await (
          await fetch("/api/v1/session", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: "{}",
          })
        ).json()
      ).guest,
  );
  await page.evaluate(
    (key) =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open("skilllab");
        open.onsuccess = () => {
          const db = open.result;
          const tx = db.transaction("drafts", "readwrite");
          tx.objectStore("drafts").put({ source: 123 }, key);
          tx.oncomplete = () => {
            db.close();
            resolve();
          };
          tx.onabort = () => reject(tx.error);
        };
      }),
    guest + "/toolbar",
  );
  await page.reload();
  await expect(
    page.getByText("Invalid local draft recovered from starter."),
  ).toBeVisible();
});
test("E18 · keyboard run and exit", async ({ page }) => {
  await open(page);
  await page.locator(".cm-content").focus();
  await page.keyboard.press("Control+Enter");
  await expect(page.locator("iframe")).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.locator(".cm-content")).not.toBeFocused();
});
test("E20 · active content rejected and opaque frame", async ({ page }) => {
  const external: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("example.invalid")) external.push(r.url());
  });
  await page.goto("/exercises/landmarks");
  await expect(page.locator(".cm-content")).toBeVisible();
  await edit(page, '<img src="https://example.invalid/">');
  await page.getByText("Run ▶").click();
  await expect(page.getByRole("alert")).toBeVisible();
  await edit(page, "<main><h1>Field notes</h1></main>");
  await page.getByText("Run ▶").click();
  await expect(
    page.frameLocator("iframe").getByText("Field notes"),
  ).toBeVisible();
  expect(
    await page
      .locator("iframe")
      .evaluate((el) => (el as HTMLIFrameElement).contentDocument === null),
  ).toBe(true);
  expect(external).toEqual([]);
});
for (const width of [320, 375, 768, 1024, 1440, 1920]) {
  test(
    "E19 · " + width + "px responsive and accessibility",
    async ({ page, browserName }, info) => {
      await page.setViewportSize({ width, height: width === 768 ? 540 : 900 });
      await open(page);
      await expect(page.locator("body")).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      const axe = await new AxeBuilder({ page }).analyze();
      await info.attach("axe", {
        body: JSON.stringify(axe),
        contentType: "application/json",
      });
      expect(
        axe.violations.filter(
          (v) => v.impact === "critical" || v.impact === "serious",
        ),
      ).toEqual([]);
      await page.screenshot({
        path: "test-results/" + browserName + "-" + width + ".png",
        fullPage: true,
      });
      if (width < 740) {
        await page.getByText("Run ▶").click();
        await expect(
          page.frameLocator("iframe").getByText("Save"),
        ).toBeVisible();
        await page.getByRole("button", { name: "Code", exact: true }).click();
        await expect(page.locator(".cm-content")).toBeVisible();
      }
    },
  );
}
test("E14 · return to the latest unfinished draft", async ({ page }) => {
  await open(page);
  await edit(page, solution);
  await expect(page.getByText(/^Saved /)).toBeVisible();
  await page.goto("/");
  const resume = page.getByText("Continue learning →");
  await expect(resume).toHaveAttribute("href", "/exercises/toolbar");
  await resume.click();
  await expect(page.locator(".cm-content")).toContainText("16px");
});
test("E16 · lost response and offline recovery", async ({ page, context }) => {
  await open(page);
  await context.setOffline(true);
  await expect(page.getByText(/Offline. Changes/)).toBeVisible();
  await edit(page, solution);
  await expect(page.getByText("Retry save")).toBeVisible();
  await context.setOffline(false);
  await page.getByText("Retry save").click();
  await expect(page.getByText(/^Saved /)).toBeVisible();
});
test("E16 · concurrent draft updates require an explicit choice", async ({
  page,
  context,
}) => {
  await open(page);
  const other = await context.newPage();
  await open(other);
  await edit(page, solution);
  await expect(page.getByText(/^Saved /)).toBeVisible();
  await edit(other, ".toolbar{display:flex;gap:18px}");
  await expect(other.getByText("Choose a draft")).toBeVisible();
  await other.getByText("Restore server version").click();
  await expect(other.locator(".cm-content")).toContainText("16px");
});
test("E20 · controlled event states", async ({ page }) => {
  await page.goto("/exercises/events");
  await expect(page.locator(".cm-content")).toBeVisible();
  await page.getByText("Run ▶").click();
  await page.getByText("Simulate click (0)").click();
  await expect(page.frameLocator("iframe").locator("output")).toHaveText("2");
});
