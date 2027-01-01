# SkillLab

SkillLab is a browser-based learning platform for practicing HTML, CSS and JavaScript. A learner can read a short explanation, edit starter code, run a preview and check the result. The [release review](docs/release-review.md) records the production checks and their limits.

[Learning](#learning) · [Architecture](#architecture) · [Data](#data) · [API](#api) · [Setup](#setup) · [Verification](#verification) · [Release](#release)

## Overview

Tutorials often leave the learner to find a separate editor, diagnose mistakes and remember where to resume. SkillLab connects those steps for beginner and intermediate web developers. It offers guest access, a searchable catalog, lesson navigation, hints, practice history and draft recovery. Its scope is personal study. It excludes authoring, grading for credentials, commerce and social features.

## Learning

The [curriculum](domain/content.ts) has four lessons each for HTML, CSS and JavaScript and one integrated challenge. Each lesson includes an objective, explanation, example, task, starter and two hints. Practice and reading completion are separate.

Try the Flexbox lesson at `/lessons/toolbar`. Open its exercise, change the gap from 12px to 16px and select Run. Check solution evaluates the flex row and spacing separately. The checker uses parsed declarations and the final value of each property. A successful retry adds one completion. The counter challenge combines markup, CSS and a simulated click handler.

HTML tasks inspect structure and attributes. JavaScript tasks evaluate a limited syntax tree against finite inputs. Validation definitions are visible in the browser. Results are useful for practice and carry no assessment authority.

## Architecture

A single TypeScript project shares curriculum definitions between React and Express. Vite builds the browser assets. Express serves the SPA and versioned API. PostgreSQL provides relational constraints and transactions. IndexedDB holds browser recovery records.

```mermaid
flowchart LR
  Learner --> React
  React --> Catalog
  React --> Workspace
  Workspace --> Editor
  Workspace --> Validator
  Validator --> Preview["Sandboxed preview"]
  Workspace --> IndexedDB
  React --> Express
  Express --> PostgreSQL
```

React Router handles deep links and search parameters. Session state holds progress. The workspace owns hints, result status and preview state. A lazy CodeMirror component uses language extensions and a keyboard-accessible plain text alternative. The draft hook coordinates local recovery and asynchronous writes. The server resolves the guest from a short-lived cookie and scopes private operations to that guest.

A modular monolith keeps setup and transactions simple. CodeMirror was selected after comparing initialization, transfer size and keyboard behavior on desktop and mobile widths. See [decisions](docs/decisions.md) and [dependency roles](docs/dependencies.md).

## Data

```mermaid
erDiagram
  PATHS ||--|{ MODULES : contains
  MODULES ||--|{ LESSONS : groups
  LESSONS ||--|| EXERCISES : provides
  EXERCISES ||--|{ EXERCISE_VERSIONS : versions
  EXERCISE_VERSIONS ||--o{ ATTEMPTS : records
  EXERCISE_VERSIONS ||--o{ DRAFTS : supports
  GUESTS ||--o{ ATTEMPTS : submits
  GUESTS ||--o{ DRAFTS : owns
  GUESTS ||--o{ LESSON_COMPLETIONS : earns
  LESSONS ||--o{ LESSON_COMPLETIONS : identifies
  GUESTS ||--o{ EXERCISE_COMPLETIONS : earns
  EXERCISES ||--o{ EXERCISE_COMPLETIONS : identifies
```

The [schema](db/001.sql) uses guest-scoped primary keys, foreign keys and a history index. The [migration](server/migrate.ts) loads the versioned curriculum in a transaction. Guest sessions expire after 30 days. Expired data requires operator retention maintenance.

The browser stores a schema-versioned envelope with the guest ID, exercise ID, source, revision and dirty flag. It stages local writes immediately and debounces server synchronization. A server revision mismatch prompts an explicit choice. Progress counts unique completed exercise IDs in each path.

## API

The base URL is `/api/v1`. Public endpoints expose paths, lessons and exercise definitions. The browser opens a guest session, loads progress and submits attempts. A guest row lock serializes conflicting writes. Attempt IDs support idempotent retry. The [API reference](docs/api.md) covers requests, responses and errors.

## Security

The [threat model](docs/threat-model.md) covers session ownership, stored code, network restrictions and resource limits. The preview accepts a restricted markup and stylesheet subset inside a sandbox with no permissions. JavaScript tasks use bounded interpretation over known values and simulated events. The server stores code as data and accepts self-reported results. Browser checks confirmed an opaque frame and rejected active markup without external requests.

## Recovery

A failed API request exposes a retry control. Malformed drafts are validated before use. A dirty local copy with a different remote revision triggers a conflict. Reset requires confirmation. Invalid routes link back to the catalog. The [operations guide](docs/operations.md) covers recovery, database backups and independent restoration.

## Setup

Use Node 24.20.0, npm 11.19.0 and PostgreSQL 17. The local Windows bootstrap creates an isolated database and environment file. The [preflight](docs/preflight.md) requires 6144 MiB free before heavy workloads. Run the following in PowerShell from the root.

```powershell
node scripts/preflight.mjs
npm ci
pwsh -NoProfile -File scripts/local-postgres.ps1
npm run db:migrate
npm run build
npm start
```

Open [SkillLab locally](http://127.0.0.1:4173/). For a separate PostgreSQL installation, provide DATABASE_URL and TEST_DATABASE_URL in an ignored environment file. The test database name must end in _test. See [operations](docs/operations.md) for dev mode and troubleshooting.

The web directory contains React and CSS. Domain holds content, checks and recovery logic. Server and db hold REST and SQL. Tests, scripts, docs, design and evidence contain verification and handover materials.

## Verification

```powershell
npm run format:check
npm run lint
npm run typecheck
npm run test:coverage
npx playwright install chromium firefox webkit
npm run test:e2e
npm audit
node scripts/inventory.mjs
```

The candidate passed 82 tests with zero skips. Domain coverage reached 98.64% lines, 97.09% branches and 100% functions. See [verification](docs/verification.md), [test strategy](docs/test-strategy.md) and [evidence](evidence/manifest.json).

The browser suite covers Chromium, Firefox and WebKit, six viewport widths, keyboard input and axe. Each engine has 21 distinct passing cases across the recorded builds. See [runtime verification](docs/runtime-resume.md) for the split build and outstanding checks. The design uses a responsive grid, named controls, focus styling, a native dialog and status announcements. Keyboard review passed. The spoken screen-reader output still needs confirmation.

## Performance

The Node baseline measures toolbar checks and preview serialization. The [raw samples](evidence/domain-baseline.json) include 25 batches of ten operations after warmup. They measure parser work only. The [production baseline](evidence/performance-split.json) measures seven cold catalog, lesson and editor journeys. [Final measurements](evidence/performance-strict.json) show lower transfer sizes and slower median catalog readiness. The [controlled comparison](evidence/catalog-timing.json) isolated the wait for saved progress. The heading appeared at about 72 ms in both variants. The [Lighthouse run](evidence/lighthouse-strict.json) scored 100 in performance, accessibility and best practices for the local catalog.

## JD

[SmartED traceability](docs/jd.md) maps the 21 addendum competencies to source and checks. [Résumé evidence](docs/resume.md) and [interview notes](docs/interview.md) describe the project and its limitations.

## Operations

The [runbook](docs/operations.md) covers database setup, recovery and troubleshooting. The [restore exercise](evidence/restore.json) verified all ten tables with synthetic data. The [runtime handover](docs/runtime-resume.md) identifies the release limitations and evidence for each build.

## Release

[Approved design A](design/A.png) is a concept board. [Desktop](evidence/workspace-strict.png) and [mobile](evidence/chromium-375.png) captures show the split build. The [briefing](evidence/skilllab-final.pdf) and [captioned walkthrough](evidence/skilllab-final.mp4) show runtime revision `5a5228f`. Commit `2b1df0d` packaged the same application with its evidence. The [clean checkout](evidence/checkout-final.json) reproduced all eight final asset hashes. A listener verified Flexbox feedback and progress in Windows Narrator. The count was read after navigation. The [public release](https://github.com/SaiPraneeth9955/skilllab/commit/61753a829782f2c918c58002ad49199607f25d4c) passed [GitHub Actions](https://github.com/SaiPraneeth9955/skilllab/actions/runs/53097188490). The [independent public checkout](evidence/public-release.json) matched all eight production assets. A hosted application requires separate approval. The [workflow](.github/workflows/verify.yml) defines local-equivalent CI stages. The [release review](docs/release-review.md) explains the tested source and documentation commits. [Publication procedure](docs/publication.md)

[Acceptance ledger](docs/acceptance.json) · [Documentation parity](docs/parity.md) · [Execution status](docs/status.md) · [Evidence manifest](evidence/manifest.json)

Dependencies retain their respective licenses. The [inventory](evidence/inventory.json) lists package versions and license identifiers. A project-wide redistribution license remains undecided.
