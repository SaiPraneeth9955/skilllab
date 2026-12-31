# Release review

The tested application is **5a5228f**. The briefing, walkthrough and independent checkout use that revision. **2b1df0d** added documentation, evidence, Git attributes and evidence scripts. The application, schema, build configuration and lockfile are identical. The closure commit adds review material and an isolated benchmark. It does not change the application. Use the clean Git head at the time of publication. [Parity check](../evidence/closure-check.json)

| Gate | Review and disposition |
|---|---|
| C14 | Windows Narrator ran in Edge with the production CSS exercise. The accessibility tree exposed CSS code, the preview document, Save, Cancel, feedback and attempt status. This session could not receive audio. Spoken announcements remain unverified. |
| G09 | The workflow parses and its local stages have evidence. Hosted execution requires the exact pushed SHA. |
| X01 | The original 60-section historical contract remains unavailable. The supplied substitute is mapped in [parity](parity.md). Historical parity remains unverified. |
| X06 | Local review checked the release inputs, evidence and independent checkout. Final acceptance awaits the screen reader and publication checks. |
| I06 | The user authorized publication to `SaiPraneeth9955/skilllab` after the manual Narrator check and publication safety review. |
| I07 | Verify public visibility by reading the repository while signed out. |
| I08 | Compare the remote branch head to the approved local SHA. |
| I09 | Inspect the exact commit's hosted workflow, job statuses and artifacts. |
| I10 | A public app needs a separate deployment decision and verified storage. The local video is available. |
| I11 | Repeat setup from a new public checkout with isolated data. |

## Timing investigation

The earlier 108.1 and 135.5 ms samples measured Playwright waiting for Continue learning. They are preserved in the [earlier series](../evidence/performance-split.json) and [later series](../evidence/performance-strict.json). The [controlled experiment](../evidence/catalog-timing.json) alternated the order of two builds in twelve pairs after two warmup pairs. Each navigation used a new Chromium context. The control removed only the progress readiness condition from the link. Both builds used the same local PostgreSQL server.

| Median since navigation | Early link control | Release candidate |
|---|---:|---:|
| Heading in the DOM | 72.3 ms | 72.1 ms |
| Continue learning in the DOM | 72.3 ms | 113.3 ms |
| Playwright observed the link | 112.7 ms | 141.5 ms |

The candidate inserted the link 3.3 to 3.8 ms after the progress response. The early link can point to the wrong exercise. The results support the progress dependency as the cause of the measured difference. The heading appeared at similar times. Retain the guard and measure initial content and resume readiness separately. These are local timings with no network throttling.

## Accessibility follow-up

The Windows Narrator session used Edge and the production toolbar exercise. A second audio capability check confirmed the session cannot capture speech. The computer audio tool reported that this session lacks audio input. The accessible tree was inspected with Narrator running, and Narrator was closed afterward. [Keyboard evidence](../evidence/keyboard-final.json) provides a separate automated check.

For a listening check, open the production toolbar exercise in Edge and use Narrator. Confirm the editor name, the preview document and its two controls. Submit the starter and record the feedback spoken. Set the gap to 16px, resubmit and inspect the completed lesson link and progress announcement. Record actual words, browser, screen reader version and any omissions. The remaining question is whether the learner hears the changes without an extra navigation step.

## Local review

The [checkout](../evidence/checkout-final.json) reproduced the eight asset hashes and verified the saved draft. The [restore drill](../evidence/restore.json) matched ten tables. The [security checks](runtime-resume.md) cover bounded input, session isolation, CSP, the current npm audit and historical signature scan. The three-page PDF contains the runtime identifier on each page. FFprobe confirmed 93.76 seconds, 2344 H.264 frames and 1280 by 800 pixels. The inspected captioned frame shows the failed check and explanation. The recorded CI fixture is the sole historical credential-pattern match. Use the [evidence manifest](../evidence/manifest.json) to distinguish tests, application source and documentation revisions.

## Publication safety review

The full history through f16854d contained 16 commits and 221 unique reachable file blobs. The review inspected Git metadata, names, text, JSON, media and package records. It found no live credentials, private contact details, local account paths, database exports or secret configuration. The historical match in 4931598 was a fixed disposable CI password limited to a temporary PostgreSQL service. The workflow replaced it with per-run values in a48d454. The current local bootstrap generates a random password in ignored storage. The GitHub account in the procedure is the intended public destination.

The history review covered 34 PNG files and 18 images embedded in two Lighthouse reports. The images show the original design studies and local application. The two three-page PDFs contain no attachments or launch actions. Both MP4 files contain only the local walkthrough video with captions. The project references libraries through its lockfile. The installed packages include license notices, with pg-types and pgpass carrying their MIT terms in their README files. No third-party source archive, font file or previous project screenshot was found in the tracked assets.

The review checked the 118 recorded evidence hashes and all eight production assets against the independent checkout. Git history and media checks are bounded observations. The original documentation contract remains unavailable. No hosted application is authorized.
