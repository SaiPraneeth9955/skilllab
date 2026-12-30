# Design and architecture decisions

## Design review

[A · Integrated workspace](../design/A.png) keeps a searchable path rail and places the edit/run/check cycle in one view. On narrow screens the lesson, code and preview share one pane. The objective and feedback stay visible. This minimizes context switches for practice. A persistent rail costs width and needs a mobile disclosure. Recommended.

[B · Lesson-first](../design/B.png) follows a reading sequence with inline practice. The article, outline and next link make the learning order clear. A linear tab order and stacked phone layout simplify navigation. Repeated checks require more scrolling. The editor can load on approach to practice.

[C · Challenge studio](../design/C.png) places requirements next to the output and opens the explanation on demand. A phone starts with the task, then opens code or preview. This makes individual checks prominent. An adaptive hint panel adds focus and state management, and the workspace opens the editor immediately.

All three use a clear focus ring, skip links, labeled controls, 44px touch targets, non-color feedback, status announcements and reduced motion. Use keyboard-accessible disclosure controls, restore focus after dialogs and allow Tab to exit the editor. Keep retry and clear-filter actions distinct. The boards are static mockups produced with the local drawing tool. Illustrative progress is sample data.

[MDN](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content) informed the sequence of examples and practice. [CodePen](https://codepen.io/features/) informed the short edit-to-result loop. [Chrome DevTools](https://developer.chrome.com/docs/devtools/css/grid) informed visual layout checks. SkillLab puts the learning goal and specific feedback beside the result.

The user explicitly approved A — Integrated workspace. The implementation uses a path sidebar, desktop split view and mobile tabs. The [desktop](../evidence/workspace-languages.png) and [mobile](../evidence/chromium-375.png) captures show the design in production. The header includes history, and feedback spans both columns. The workspace controls form a named group.

## Architecture

Single repository, strict TypeScript, shared domain, React and Vite, Express and PostgreSQL. Use route state and component state, with guest progress passed to the catalog and workspace. IndexedDB holds local recovery copies. The server owns session-scoped revisions and completion. Keep a single transaction per attempt. The alternative of a separate service per feature adds deployment and consistency costs for one practice product. No paid service required.

CodeMirror is selected for the mobile and keyboard workflows. The [comparison](../evidence/editors.json) used 80 lines of CSS, seven measurements after warmup and Chromium at 1200px and 375px. Median initialization was 21.3 and 20.9 ms with CodeMirror, compared with 25.5 and 24.0 ms with Monaco. Tab moved to the next button in CodeMirror at both widths. Monaco consumed Tab in its default configuration. The gzip sizes were 196883 bytes for CodeMirror and 1706228 bytes across Monaco assets and workers. These are fixture sizes. Both candidates are MIT licensed and support HTML, CSS and JavaScript. CodeMirror offers modular language extensions and an explicit tab-focus mode. Monaco requires worker integration for its language features and its FAQ excludes mobile support. See [CodeMirror](https://codemirror.net/docs/ref/) and [Monaco](https://github.com/microsoft/monaco-editor#faq).
