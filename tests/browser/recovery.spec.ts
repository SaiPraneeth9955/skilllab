import { expect, test } from "@playwright/test";

test("Delayed progress hides the resume action until the server responds", async ({
  page,
}) => {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(
    "**/api/v1/progress",
    async (route) => {
      await gate;
      await route.continue();
    },
    { times: 1 },
  );
  await page.goto("/");
  await expect(page.getByText("Loading guest progress…")).toBeVisible();
  await expect(page.getByText("Continue learning →")).toHaveCount(0);
  release();
  await expect(page.getByText("Continue learning →")).toHaveAttribute(
    "href",
    "/exercises/landmarks",
  );
});

test("An unavailable session recovers on retry", async ({ page }) => {
  await page.route(
    "**/api/v1/session",
    (route) =>
      route.fulfill({
        status: 503,
        json: { error: "Storage unavailable. Retry shortly." },
      }),
    { times: 1 },
  );
  await page.goto("/exercises/toolbar");
  await expect(page.getByRole("alert")).toContainText("Storage unavailable");
  await page.getByRole("button", { name: "Retry", exact: true }).click();
  await expect(page.locator(".cm-content")).toBeVisible();
});

test("A timed-out attempt retries with its original ID", async ({ page }) => {
  await page.goto("/exercises/toolbar");
  await expect(page.locator(".cm-content")).toBeVisible();
  const ids: string[] = [];
  page.on("request", (request) => {
    if (request.url().endsWith("/attempts"))
      ids.push(request.postDataJSON().id);
  });
  await page.route(
    "**/api/v1/attempts",
    async (route) => {
      const response = await route.fetch();
      await new Promise((resolve) => setTimeout(resolve, 6500));
      await route.fulfill({ response }).catch(() => undefined);
    },
    { times: 1 },
  );
  await page.getByText("Check solution").click();
  await page.getByText("Retry attempt").click({ timeout: 10000 });
  await expect(page.getByText("Attempt saved.")).toBeVisible();
  expect(ids).toHaveLength(2);
  expect(ids[0]).toBe(ids[1]);
  await page.getByText("Guest learner · History").click();
  await expect(page.locator(".history p")).toHaveCount(1);
});

test("A failed workspace import exposes the recovery boundary", async ({
  page,
}) => {
  await page.route("**/assets/Workspace-*.js", (route) => route.abort(), {
    times: 1,
  });
  await page.goto("/exercises/toolbar");
  await page.getByText("Reload and recover draft").click();
  await expect(page.locator(".cm-content")).toBeVisible();
});

test("Counter challenge switches files and updates its isolated output", async ({
  page,
}) => {
  await page.goto("/exercises/counter");
  await expect(page.locator(".cm-content")).toBeVisible();
  for (const [name, code] of [
    ["CSS", "#add { color: #0055aa }"],
    [
      "JS",
      'add.addEventListener("click", () => total.textContent = Number(total.textContent) + 1)',
    ],
  ] as const) {
    await page.getByRole("button", { name, exact: true }).last().click();
    const editor = page.locator(".cm-content");
    await expect(editor).toHaveAttribute("aria-label", name + " code");
    await editor.focus();
    await page.keyboard.press("ControlOrMeta+a");
    await page.keyboard.insertText(code);
  }
  await page.getByText("Run ▶").click();
  await page.getByText("Simulate click (0)").click();
  await expect(page.frameLocator("iframe").locator("output")).toHaveText("1");
  await page.getByText("Check solution").click();
  await expect(page.getByText("4 of 4 checks passed")).toBeVisible();
  await expect(page.getByText("Attempt saved.")).toBeVisible();
});
