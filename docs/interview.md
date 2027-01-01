# Explaining SkillLab

**Why this project?** A learner needs to see what a small change does. The toolbar exercise makes that concrete. Change a 12px gap to 16px, run the preview and compare the two criteria.

**How is React organized?** Session loads progress. Catalog reads the search parameters. Workspace owns the active pane and feedback. Editor attaches a CodeMirror view in an effect and destroys it on cleanup. A ref keeps the change callback current. A draft hook coordinates IndexedDB and the server.

**How does HTML and CSS help?** A navigation landmark holds paths, a main landmark holds the current task and a native dialog confirms reset. CSS Grid sets the large-screen columns, Flexbox groups controls and media queries switch narrow screens to one pane. Tab leaves the editor and a plain text control provides an alternative.

**How do you support JavaScript safely?** Acorn parses a limited expression into a tree. A small interpreter handles approved arithmetic and comparisons. Event exercises model a button and a counter. A sandboxed iframe receives a serialized HTML subset, a validated stylesheet and a restrictive CSP. The browser tests still need to establish isolation in practice.

**How does the server work?** Express resolves a guest from a cookie digest. PostgreSQL stores a draft revision, attempts and separate completions. The unique guest and exercise pair prevents repeated passes from increasing progress. An attempt ID also supports retry after a lost response. Practice outcomes are self-reported.

**Describe a bug.** The first failed read left an empty draft. Retry tried to upload only dirty drafts, so clicking it did nothing. A component test reproduced the missing recovery. I added a pending-read flag so retry fetches the server copy before deciding whether to sync. The regression passed.

**What did you measure?** The Node benchmark measures validation and preview serialization separately. A browser trace would include input, layout, paint and network timing. The editor is loaded through a lazy import. A production comparison is needed before claiming a speed improvement.

**What did you test?** I used positive and negative fixtures, malformed input, duplicate and stale state, a simulated database outage and a component journey. PostgreSQL checks passed, the WebKit resume regression passed and the independent checkout reproduced the build. Local Git commits record the progression from requirements to domain rules, API and interface.

**What would you improve?** Check whether screen readers announce progress immediately after a successful submission. The listener heard the result and then navigated to the count. The browser timings show why lower transfer size alone cannot establish faster interaction.
