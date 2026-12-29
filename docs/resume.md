# SkillLab — Interactive Coding and Web Development Learning Platform

Personal project for web development practice. React.js, TypeScript, HTML, CSS, JavaScript, Express, PostgreSQL, IndexedDB, Vitest and Git.

- Built 13 browser coding exercises across HTML, CSS, JavaScript and an integrated counter challenge, with starter code, hints and criterion-level feedback. [Curriculum](../domain/content.ts)
- Implemented a responsive React workspace, accessible form controls and a restricted preview pipeline for learner submissions. [Workspace](../web/Workspace.tsx) · [Preview](../domain/exercises.ts)
- Integrated REST APIs for guest progress and revisioned drafts. Diagnosed and fixed draft recovery after a failed read using a component regression test. [API](../server/app.ts) · [Regression test](../tests/components.test.tsx)
- Passed 78 local tests and measured 98.64% line coverage in the deterministic domain modules. Three database tests were skipped. [Tests](../evidence/units.json) · [Coverage](../evidence/coverage.json)

Local evidence only. Public links, hosted CI and browser performance claims require release verification.
