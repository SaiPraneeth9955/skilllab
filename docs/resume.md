# SkillLab — Interactive Coding and Web Development Learning Platform

Personal project for web development practice. React.js, TypeScript, HTML, CSS, JavaScript, Express, PostgreSQL, IndexedDB, Vitest and Git.

- Built 13 browser coding exercises across HTML, CSS, JavaScript and an integrated counter challenge, with starter code, hints and criterion-level feedback. [Curriculum](../domain/content.ts)
- Implemented a responsive React workspace, labeled controls and a restricted preview pipeline for learner submissions. [Workspace](../web/Workspace.tsx) · [Preview](../domain/exercises.ts)
- Integrated REST APIs for guest progress and revisioned drafts. Diagnosed and fixed draft recovery after a failed read using a component regression test. [API](../server/app.ts) · [Regression test](../tests/components.test.tsx)
- Passed 82 local tests and measured 98.64% domain line coverage. Verified six screen widths in Chromium, Firefox and WebKit. [Tests](../evidence/strict-units.json) · [API](../evidence/strict-api.json) · [Coverage](../evidence/coverage-strict.json) · [Browser evidence](runtime-resume.md)

- Reduced the catalog JavaScript entry from 880 kB to 367 kB by loading the practice workspace on demand. [Baseline](../evidence/build-baseline.json) · [Final build](../evidence/build-accessible.json)

- Published SkillLab on GitHub with a PostgreSQL-backed Actions workflow. Reproduced eight production asset hashes from a fresh public clone and verified draft recovery after reload. [Workflow](https://github.com/SaiPraneeth9955/skilllab/actions/runs/53097188490) · [Release record](../evidence/public-release.json)

The measurements describe local tests. The smaller bundle did not reduce the measured time to a valid resume link. [Controlled comparison](../evidence/catalog-timing.json)
