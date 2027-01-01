# Release review

The tested application is **5a5228f**. The briefing, walkthrough and independent checkout use that revision. **2b1df0d** added documentation, evidence, Git attributes and evidence scripts. The application, schema, build configuration and lockfile are identical. The closure commit adds review material and an isolated benchmark. It does not change the application. Use the clean Git head at the time of publication. [Parity check](../evidence/closure-check.json)

| Gate | Review and disposition |
|---|---|
| C14 | A listener confirmed the editor, preview controls, corrective feedback, passing checks, save status and exercise count in Windows Narrator. The count was read after navigation. |
| G09 | The [hosted workflow](https://github.com/SaiPraneeth9955/skilllab/actions/runs/53097188490) passed for 61753a8. |
| X01 | The original 60-section historical contract remains unavailable. The supplied substitute is mapped in [parity](parity.md). Historical parity remains unverified. |
| X06 | Local review checked the release inputs, evidence, independent checkout and live listening results. The [public verification](../evidence/public-release.json) confirmed the release SHA, checkout, workflow and media. |
| I06 | The user authorized publication to `SaiPraneeth9955/skilllab` after the manual Narrator check and publication safety review. |
| I07 | The repository returned HTTP 200 without authentication. |
| I08 | The remote main head matched the approved release 61753a8. |
| I09 | The verify job succeeded and uploaded browser-results. |
| I10 | A public app needs a separate deployment decision and verified storage. The local video is available. |
| I11 | A fresh public checkout matched eight assets and restored a saved draft and progress with isolated data. |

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

The user listened to the production Flexbox exercise in Microsoft Edge and reported the spoken words. Installed versions were Edge 159.0.4402.78 and Narrator 10.0.26100.10075. The observations below come from the listener, with the visible state checked separately in Edge.

| Action | Reported speech and observations |
|---|---|
| Focus the editor | “CSS code, edit” followed by the starter CSS, Tab and Control plus Enter instructions. |
| Inspect the preview | “Save” followed by browser tab details. Selecting Cancel produced “Exercise preview document, cancel button”. The preview opening announcement was unclear. |
| Check the 12px starter | “Attempt saved.” The listener later confirmed “Set the toolbar gap to 16px”. |
| Change the gap to 16px and check again | “Two of two checks passed. Met use a flex row on dot toolbar. Met set the toolbar gap to sixteen px. Attempt saved.” The listener reported these after submission without another click. |
| Follow the checked lesson link | “Learning paths navigation, link, Flexbox spacing, current page.” Edge showed a checkmark. The listener reported the current page and lesson position. |
| Select the progress text | “One of four exercises complete.” This required navigating to the count. Automatic announcement of the count and spoken interpretation of the checkmark remain unconfirmed. |

The listening check covers this exercise in one browser and screen reader. The [keyboard report](../evidence/keyboard-final.json) covers separate automated checks.

## Local review

The [checkout](../evidence/checkout-final.json) reproduced the eight asset hashes and verified the saved draft. The [restore drill](../evidence/restore.json) matched ten tables. The [security checks](runtime-resume.md) cover bounded input, session isolation, CSP, the current npm audit and historical signature scan. The three-page PDF contains the runtime identifier on each page. FFprobe confirmed 93.76 seconds, 2344 H.264 frames and 1280 by 800 pixels. The inspected captioned frame shows the failed check and explanation. The recorded CI fixture is the sole historical credential-pattern match. Use the [evidence manifest](../evidence/manifest.json) to distinguish tests, application source and documentation revisions.

## Publication safety review

The full history through f16854d contained 16 commits and 221 unique reachable file blobs. The review inspected Git metadata, names, text, JSON, media and package records. It found no live credentials, private contact details, local account paths, database exports or secret configuration. The historical match in 4931598 was a fixed disposable CI password limited to a temporary PostgreSQL service. The workflow replaced it with per-run values in a48d454. The current local bootstrap generates a random password in ignored storage. The GitHub account in the procedure is the intended public destination.

The history review covered 34 PNG files and 18 images embedded in two Lighthouse reports. The images show the original design studies and local application. The two three-page PDFs contain no attachments or launch actions. Both MP4 files contain only the local walkthrough video with captions. The project references libraries through its lockfile. The installed packages include license notices, with pg-types and pgpass carrying their MIT terms in their README files. No third-party source archive, font file or previous project screenshot was found in the tracked assets.

The review checked the 118 recorded evidence hashes and all eight production assets against the independent checkout. Git history and media checks are bounded observations. The original documentation contract remains unavailable. No hosted application is authorized.
