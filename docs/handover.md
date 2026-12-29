# SkillLab · local handover

React and TypeScript workspace with HTML and CSS previews, constrained JavaScript, 13 practice exercises, IndexedDB recovery and a PostgreSQL-backed guest API. The project remains a local candidate. The [status](status.md) and [ledger](acceptance.json) identify remaining release work.

The [test record](../evidence/units.json) contains 78 passing checks and three skipped PostgreSQL cases. The [coverage report](../evidence/coverage.json) covers domain modules. The [Node baseline](../evidence/domain-baseline.json) covers validation and preview serialization. [Verification](verification.md) describes the recovered draft bug, static checks and scan findings.

The 6 GiB startup threshold prevented heavy workloads. The host reported a low sample of 3962 MiB. This blocks final build verification, database tests, editor comparison, browser and accessibility checks, independent reproduction, restore validation, production benchmarks, screenshots, PDF and video. No publication or hosted CI was performed.

Use the [operations guide](operations.md) after the resource check passes. See [JD mapping](jd.md), [résumé](resume.md), [interview notes](interview.md) and [documentation parity](parity.md). Historical parity remains unverified.
