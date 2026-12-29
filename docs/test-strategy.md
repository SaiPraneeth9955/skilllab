# Verification

| IDs | Fixture and expected result |
|---|---|
| E01–04 | Empty guest, combined topic/text filters, clear search, direct lesson, back/forward, bad ID recovery |
| E05–11 | Edit the toolbar, run preview, fail at 12px, request hint, pass at 16px and retry equivalent CSS |
| E12–15 | Complete once, reload, resume an unfinished draft, cancel and confirm reset |
| E16–17 | Abort a write, return 503, time out, corrupt local envelope, retry without dropping the last valid copy |
| E18–19 | Keyboard-only journey and mobile touch flow, inspect focus, reading order and status announcements |
| E20 | Reject active markup, navigation, URLs and unbounded JS. Verify zero unexpected network requests, parent integrity and preview recovery |
| E21 | Two fresh cookie jars. Check isolated progress/drafts, expired session, forged identity and foreign origin |
| E22 | Fresh checkout with fresh DB, lockfile install, migrations twice, production build, representative workflow |

Inject offline transitions, interrupted autosave, competing revisions, duplicate attempts, malformed API JSON, unavailable database and a render exception. Assert recovery and durable data independently of the visible error. Inspect all six widths (320, 375, 768, 1024, 1440, 1920) and phone landscape across Chromium, Firefox and WebKit. Capture axe and keyboard evidence. Profile identical production tasks before and after optimization. Use one worker and record browser versions, raw samples, medians, ranges and failures.
