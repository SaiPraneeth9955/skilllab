# Local verification

Historical source a48d454cb7a95403f9ab70c9df60e87e65af9200. The domain, API and UI tests ran on 3428be2520c25c0a431e7daddbd8e800725c3847. The intervening changes only affect CI and the inventory script. The original test evidence remains valid for the same local inputs. See [evidence](../evidence/manifest.json) for hashes.

- Prettier, ESLint and TypeScript exited successfully. Vitest ran four files with 78 passed, 0 failed and 3 skipped. The skipped cases require PostgreSQL. Domain coverage was 98.64% lines, 97.09% branches, 100% functions and 98.79% statements.
- The initial draft retry regression failed for an empty local record. The fix reruns the remote read. Local write failure, corrupt state, search and an exercise loop were covered using jsdom and mocks.
- npm audit returned zero known advisories. A limited signature scan initially flagged the CI fixture and a variable in the PostgreSQL script. CI now uses per-run values. The final scan reported zero matches for its tracked text scope. This scan excludes history and generated evidence.
- The lockfile includes MIT, Apache-2.0, ISC, BlueOak-1.0.0, BSD-2-Clause, BSD-3-Clause, CC0-1.0, CC-BY-4.0 and MPL-2.0. Axe tooling and caniuse-lite are development dependencies. Review redistribution notices against final assets before release.
- Available memory remained below the 6144 MiB startup threshold. The production build, PostgreSQL tests, browser suite, editor comparison, independent installation, backup restoration, Lighthouse, performance traces and media artifacts remain pending. No production screenshots, accessibility certification or deployment claims.

See [runtime verification](runtime-resume.md) for subsequent database, build, browser and production evidence. The earlier reports remain valid for their recorded revisions. The current release candidate is documented in the runtime report.

## Domain baseline

The toolbar validation median was 0.04979 ms and preview serialization median was 0.02397 ms per operation. Each measurement used 10 warmup operations followed by 25 batches of 10. This is a Node-only baseline. It excludes browser initialization, rendering, database, network and user input. There is no comparable post-optimization measurement.

## Deployment research

GitHub Pages hosts static files. A separate API and persistent database would be required. Render's free service sleeps after inactivity and its local storage is ephemeral. A full-stack deployment requires verified persistence, service configuration, authorization and a separate release audit. [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) · [Render free instances](https://render.com/docs/free)
