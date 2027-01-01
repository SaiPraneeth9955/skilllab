# SmartED Innovations · Junior Web Developer Intern

Source SmartED-Junior-Web-Developer-Intern-JD.pdf, SHA-256 7ADDFA99DE25ABBD9C90F9FAB66D5D671F2A0B6835C0403DC184DC5CBD300C85. Extracted with pypdf 7.4.2. The addendum expands the master J01–J19 mapping. JSON includes source, test, evidence and remaining limitation per competency.

| ID | Requirement | Feature | Source | Tests | Status |
|---|---|---|---|---|---|
| JD01 | HTML. | Semantic markup and form labels | domain/markup.ts, web/main.tsx | E05, E07, E11 | VERIFIED |
| JD02 | CSS. | Selectors, grid and responsive exercises | domain/markup.ts, web/style.css | E07, E19 | VERIFIED |
| JD03 | JavaScript. | Bounded expressions and events | domain/program.ts | E07, E11, E20 | VERIFIED |
| JD04 | React.js. | Lesson and workspace components | web/Workspace.tsx, web/Catalog.tsx | E01, E04, E06 | VERIFIED |
| JD05 | Responsive web design. | Mobile reflow and preview modes | web/style.css | E19 | VERIFIED |
| JD06 | Website and web application development. | Catalog to completion journey | web/main.tsx, server/index.ts | E01, E11, E12 | VERIFIED |
| JD07 | Interactive user interfaces. | Run, check and retry | web/Workspace.tsx | E06, E10, E11 | VERIFIED |
| JD08 | Translating UI/UX designs into working features. | Approved concept and tokens | design/A.png, web/style.css | E01, E05, E19 | VERIFIED |
| JD09 | Backend integration. | Guest sessions, drafts and attempts | server/app.ts, web/api.ts | E13, E16, E21 | VERIFIED |
| JD10 | Layout testing across screen sizes. | Six width browser matrix | tests/browser/learning.spec.ts | E19 | VERIFIED |
| JD11 | Debugging and bug fixing. | Regression and recovery log | web/useDraft.ts, web/Catalog.tsx, domain/progress.ts | E16, E17 | VERIFIED |
| JD12 | Page speed improvement. | Editor loading and profiling | scripts/measure.mjs, web/Editor.tsx, web/main.tsx | E01, E05, E07, scripts/catalog-timing.mjs | PARTIAL |
| JD13 | Usability improvement. | Keyboard navigation and hints | web/Catalog.tsx, web/Workspace.tsx | E10, E18, [C14](release-review.md#accessibility-follow-up) | VERIFIED |
| JD14 | Git version control. | Local history and lockfile | .git | git log --oneline | VERIFIED |
| JD15 | GitHub repository workflow. | Actions and authorized release | .github/workflows/verify.yml | E22, G09, I07, I08, I09, I11 | VERIFIED |
| JD16 | Logical thinking. | Deterministic checks | domain/exercises.ts | E08, E11 | VERIFIED |
| JD17 | Problem-solving. | Conflict recovery | domain/progress.ts | E16, E17 | VERIFIED |
| JD18 | Learning new tools and frameworks. | Editor and interpreter feasibility | domain/program.ts, web/Editor.tsx | scripts/compare-editors.mjs | VERIFIED |
| JD19 | Testing changes before release. | Unit, integration and browser checks | tests, vitest.config.ts | tests/browser/recovery.spec.ts, tests/api.test.ts | VERIFIED |
| JD20 | Personal project evidence. | Standalone project | README.md | E22 | VERIFIED |
| JD21 | Ability to explain the implemented project. | Interview explanations and runnable examples | docs/interview.md | E08, E16 | PARTIAL |

The audit covers 19 verified and two partial competencies. JD12 remains partial because transfer savings did not improve measured readiness. JD15 is supported by the [hosted workflow](https://github.com/SaiPraneeth9955/skilllab/actions/runs/53097188490) and [public checkout](../evidence/public-release.json). JD21 requires the candidate to explain their work. See the [release review](release-review.md).

The role includes working with UI/UX designers and backend developers, participating in project discussions and code reviews, and using feedback. These require actual participants and records. Degree eligibility and availability for six months on site in Bengaluru are candidate-specific. The project cannot establish these claims.
