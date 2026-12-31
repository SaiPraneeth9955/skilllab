# Execution

The application source is 5a5228f78d1d9a68f82faf3cb3906c283bc7570a. The earlier test commit 1f5ee29c4fa65b48ad09d7752865e2e488ab880e adds five recovery and counter cases. See [runtime verification](runtime-resume.md) for the tested revisions, measurements and limitations.

The [acceptance ledger](acceptance.json) covers 106 gates. The [evidence manifest](../evidence/manifest.json) separates historical results from the current candidate. The independent checkout, restore drill, automated tests, production build, editor comparison and media checks are recorded locally.

The [release review](release-review.md) records the remaining manual listening check and publication requirements. Historical README parity remains unverified. Publication is authorized once the manual Narrator check succeeds and the safety checks pass. A hosted application requires separate approval.
