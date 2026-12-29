# SkillLab trust boundaries

The guest browser, storage, submitted code and API requests are untrusted. The server owns the curriculum, version and completion records. Practice results have no examination value.

| Risk | Control | Required evidence |
|---|---|---|
| XSS, stored markup, DOM clobbering | Parse fragments without browser loading. Reconstruct a small HTML subset, escape text and restrict attributes. Reject active tags, event attributes and URLs. Render sources as text. | Malformed markup, nested active content, reload |
| Navigation, network, cross-origin access | Empty sandbox permissions, opaque origin, restrictive preview CSP, no external assets, no forms submission, no cross-frame messages. Validate CSS property names and values before serialization. | Browser request and navigation log, parent isolation |
| Untrusted JavaScript | Interpret a finite grammar over known values and virtual targets. No dynamic execution or browser capabilities. Only bounded data operations. No learner execution on server. | Invalid syntax, unsupported operations, size limits |
| Resource exhaustion | Limit source size, markup depth, CSS complexity and expression operations. Bound server payloads, requests and query duration. Replace preview on stop. | Oversized fixtures and recovery |
| Session theft and unauthorized access | Random guest cookie, HttpOnly, SameSite Strict, Secure on HTTPS. Store token digest only. Use server session scope on every private query. Expire sessions and isolate local data by public guest ID. | Two clients, expiry, guessed identifiers |
| Cross-site requests | Same-origin writes, JSON only, no cross-origin API access. Validate host and origin. | Rejected foreign origin and media type |
| SQL injection and poisoned drafts | Parameterized queries, strict schemas, version checks, atomic writes, no raw query errors. Validate IndexedDB envelopes on read. | Invalid input, replay, stale write and rollback |
| Dependencies and secrets | Pin lockfile, check advisories, licenses and secret exposure. Keep local configuration out of Git, logs and client build. | Audit, inventory, scan and bundle review |

The preview uses inline styles for validated declarations only. A sandbox alone cannot prevent all network side effects. Static restrictions apply before the document reaches the browser. The parent supplies trusted event transitions for the supported JavaScript tasks. No arbitrary scripts, imports, loops or user callbacks. Residual risks include browser defects, denial of service and local device access. Revisit limits after measurement.

References [iframe](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe) · [CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy)
