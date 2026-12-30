# Runtime verification · local continuation

The production build ran against cd8f2fb0bbbabf5d9089ba237572361a5f3a802f. The guarded TypeScript and Vite stages passed with 6162 MiB free at startup. Vite recorded two annotation warnings in Zod and a chunk size warning. The [asset baseline](../evidence/build-baseline.json) records raw and gzip sizes with checksums. Browser timings remain open.

PostgreSQL 17.12 ran in the isolated SkillLab data directory. The Windows tools were reused from the existing local installation. The first process exited after its command finished. A supervised run started the database, migrated the production schema, executed the three previously skipped tests and stopped PostgreSQL. The database suite applied the test migration twice. The [results](../evidence/postgres.json) cover separate guest records, stale writes, retry deduplication, unsuccessful attempts and expiry. Together with the previous run this accounts for 81 unique passing tests.

The first Chromium launch used the sandbox's empty default browser cache. The [failure](../evidence/chromium-launch-failure.json) preceded test execution. A second [launch](../evidence/chromium-sandbox-failure.json) found the installed Chromium but exited before creating a page. The production server's health endpoint responded successfully. The memory guard deferred the host-level retry.

## Reproduction

Use the [operations guide](operations.md) and run these targeted checks with the isolated PostgreSQL instance active. Each intensive task requires a passing memory preflight.

```powershell
node scripts/preflight.mjs node node_modules/typescript/bin/tsc -p tsconfig.server.json
node scripts/preflight.mjs node node_modules/vite/bin/vite.js build
node --env-file=.local/db.env build/server/migrate.js
node --env-file=.local/db.env node_modules/vitest/vitest.mjs run tests/api.test.ts -t "isolated PostgreSQL" --maxWorkers=1
```

For local browser tests, set PLAYWRIGHT_BROWSERS_PATH to the installed Playwright cache and run the production tests from the host. The Windows sandbox redirected the default cache. The local supervised test harness uses an explicit browser path, scoped PostgreSQL startup and a direct server subprocess. No public deployment was attempted.

## Interrupted working tree

The host-level Chromium run reached the production app. [Catalog](../evidence/chromium-catalog.json) and four [workflow checks](../evidence/chromium-first.json) passed. The exercise submission timed out and the 320px [axe report](../evidence/axe-first.json) found five low-contrast syntax tokens. An integration assertion reproduced the mismatch between PostgreSQL timestamp output and the client schema before the fix.

The working tree contains UTC timestamp formatting, a dark syntax palette and lazy loading for the workspace. The regression fixture now checks a timestamp crossing midnight with a +05:30 offset. These changes require fresh verification. The previous build and test records apply to the earlier revision only.

The latest preflight reported 2931 MiB and then 2864 MiB free. Later readings remained below the 4096 MiB reserve. PostgreSQL was stopped before resumption. No intensive workload started in this continuation. The 6144 MiB startup threshold remains in force.

After preflight passes, rebuild the server and client, then run the isolated database suite and the Chromium E06 and E19 cases. Preserve the previous reports. Compare the new asset hashes and gzip sizes with the baseline before continuing the remaining browser matrix and release checks.

## Production checks after memory recovery

The server and client builds passed at 7164 and 7266 MiB. The [UTC regression](../evidence/postgres-utc.json) passed all three database cases, including the calendar rollover. [Six constraint checks](../evidence/constraints.json) passed against PostgreSQL 17.12. The earlier 78 passing tests and these three database cases cover 81 unique tests. The new catalog regression still needs a run.

The initial [asset baseline](../evidence/build-baseline.json) and [split build](../evidence/build-split.json) show the catalog entry decreasing from 880163 to 367017 bytes, or 260703 to 115018 bytes gzip. The workspace now loads separately at 512276 bytes. The editor grew from 573630 to 573954 bytes. This measures transfer size, with a new language-specific build pending. The [cold timing samples](../evidence/performance-split.json) cover seven measured runs following a warmup. The [DevTools inspection](../evidence/devtools-split.json) records accessibility roles, layout, network and console errors. These are local Playwright timings including action and locator waits.

[Chromium](../evidence/chromium-split.json) passed 11 targeted checks including submission and reset. [Firefox](../evidence/firefox-split.json) passed all 16. [WebKit](../evidence/webkit-split.json) passed 15 of 16. Its resume link briefly pointed to the first lesson while the progress request was pending. The catalog now waits for progress and the test asserts the target before clicking. All 18 responsive axe scans had zero violations. The original five contrast failures now pass. Automated incomplete checks and manual review remain open. [Desktop](../evidence/workspace-split.png) and [mobile](../evidence/chromium-375.png) captures are from the split build.

The next guarded build must include the resume fix and per-language editor imports. Recheck WebKit E14, the catalog regression and impacted editor routes on each engine. Compare fresh measurements with the split build. The host deferred the build when available memory dropped to 5190 MiB. The prior reports remain historical evidence.

## Verified local candidate

Application source 00201acaf96437808bf8663752b69bc86a207deb. Additional recovery fixtures 1f5ee29c4fa65b48ad09d7752865e2e488ab880e. The [clean checkout](../evidence/checkout-strict.json) reproduced all eight production asset hashes from the same lockfile and migration. The initial checkout used a hidden directory and Express returned a 404. A visible directory resolved the setup failure. The [logical restore](../evidence/restore.json) matched all ten tables and recovered the synthetic learner's progress and draft.

The [76 unit and component tests](../evidence/strict-units.json) and [six API tests](../evidence/strict-api.json) passed with zero skips. [Domain coverage](../evidence/coverage-strict.json) was 98.64% lines, 97.09% branches and 100% functions. Formatting, TypeScript and ESLint passed. The [current npm audit](../evidence/npm-audit-current.json) reported zero known vulnerabilities. The [inventory](../evidence/inventory.json) covers tracked source signatures and license identifiers.

The WebKit resume regression passed. The browser matrix combines the earlier complete cases with affected production retests. The original 16 cases per engine were supplemented by five recovery and counter cases per engine. These are cumulative results across builds. [Chromium](../evidence/chromium-strict.json), [Firefox](../evidence/firefox-strict.json) and [WebKit](../evidence/webkit-strict.json) passed the catalog, submission and resume checks on the final build. The five new cases passed in each engine. [Chromium recovery](../evidence/chromium-recovery.json) · [Firefox recovery](../evidence/firefox-recovery.json) · [WebKit recovery](../evidence/webkit-recovery.json).

The [initial DevTools audit](../evidence/devtools-inspection.json) reported a CSP violation from the Zod feature probe and an unnamed search field. The first configuration attempt was too late. Configuring Zod before object schema initialization and naming the field removed both issues. [Final inspection](../evidence/devtools-strict.json) recorded zero issues, errors or warnings. The five keyboard timings ranged from 13 to 21 ms through two animation frames. The CPU sample uses minified production names. A dedicated React Profiler commit analysis remains open.

[Final Lighthouse](../evidence/lighthouse-strict.json) scored 100 for performance, accessibility and best practices on the local catalog. The [earlier run](../evidence/lighthouse.json) reported 96 for best practices. These are single lab runs. Responsive axe scans returned no violations. Incomplete automated checks and manual assistive technology review remain open.

The [final build](../evidence/build-strict.json) has a 367083-byte entry, down from 880163. The CSS exercise loads 462175 bytes of editor and language chunks, down from 573954 on the first split. The workspace remains above Vite's 500 kB warning threshold. The [seven-run comparison](../evidence/performance-strict.json) recorded median catalog readiness of 135.5 ms against 108.1 ms for the [split build](../evidence/performance-split.json). The editor step was 822.2 ms against 819.8 ms. The smaller transfer did not yield a measured speed improvement. These measurements include Playwright waits.

The [briefing](../evidence/skilllab.pdf) and [captioned walkthrough](../evidence/skilllab.mp4) document the 83cad23 production build before the CSP follow-up. All three PDF pages were rendered and inspected. FFprobe confirmed 1280 by 800 H.264 video, 2318 frames and 92.72 seconds. A sampled mobile frame confirmed the captions were readable. The earlier encode overlapped feedback, so captions were moved below the application. [Captions](../evidence/demo.srt).

## Final accessibility and evidence review

The final source is 5a5228f78d1d9a68f82faf3cb3906c283bc7570a. A named group now identifies the workspace views. [Keyboard inspection](../evidence/keyboard-final.json) covered the editor, Tab navigation, submission, Escape and focus restoration. Axe reported no violations. It left a non-text completion symbol and the sandboxed frame for manual review. The [independent build](../evidence/checkout-final.json) reproduced all eight [asset hashes](../evidence/build-accessible.json) and verified a fresh guest workflow after this change.

[React Profiler](../evidence/react-profile.json) measured a separate instrumented build of 00201ac, with one warmup and five cold journeys. Each had nine Session commits. Total actual render time ranged from 8.3 to 10.0 ms, with a median of 8.7 ms. This excludes network, browser layout and paint.

[History inspection](../evidence/history-review.json) checked 121 distinct text blobs across 13 revisions for five credential patterns. The only match was the old disposable CI credential in 4931598, replaced by per-run values in a48d454. The scan has limited signature coverage. The license inventory identified two MIT packages without standalone license files in the installed distribution, pg-types and pgpass. Both packages include MIT notices in their installed README files. The license review covers the local inventory and the current source.

The build and browser records are cumulative. The newest change added only a semantic role. The previous production walkthrough, briefing and timing series remain historical. The final local candidate has no hosted CI or public deployment evidence.

The [final briefing](../evidence/skilllab-final.pdf) and [captioned video](../evidence/skilllab-final.mp4) were captured from the 5a5228f build. All three PDF pages rendered and were inspected. The video is 1280 by 800 H.264 with 2344 frames over 93.76 seconds. A decoded frame confirmed captions were readable below the application. The [caption file](../evidence/final.srt) contains eleven cues. The earlier media is retained for historical comparison.
