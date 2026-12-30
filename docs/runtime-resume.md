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
