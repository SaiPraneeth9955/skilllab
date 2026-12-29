# REST API

The base path is /api/v1. A guest session is created without registration. Send same-origin JSON for writes. The cookie is HttpOnly, SameSite Strict, restricted to the API and Secure for HTTPS. Private queries resolve the guest on the server. The client-visible UUID is a local draft namespace.

| Method and resource | Request | Success |
|---|---|---|
| GET /health | Public | 200 with status ok after a storage check |
| GET /paths | Public | 200 array of id, name, description and modules |
| GET /paths/:id | Public path ID | 200 path and lesson list |
| GET /lessons/:id | Public lesson ID | 200 lesson, objective, example, task, starter, hints, difficulty and minutes |
| GET /exercises/:id | Public exercise ID | 200 id, version, task, starter and hints |
| POST /session | Empty JSON object | 201 new guest or 200 existing guest |
| GET /progress | Guest | 200 lesson and exercise ID arrays, resume ID or null, last 50 attempts |
| GET /drafts/:id | Guest, exercise ID | 200 null or source, revision and savedAt |
| PUT /drafts/:id | Guest, source and revision | 200 stored draft, 409 on a divergent revision |
| POST /attempts | Guest, UUID id, exercise, version 1 and boolean passed | 201 id, 200 id on matching replay, 409 if ID reused with different fields |
| POST /lessons/:id/complete | Guest, empty JSON object | 200 lesson id, including repeat submissions |

Resource IDs are defined in domain/content.ts. Bodies allow up to 48 KiB. Drafts accept up to 8192 UTF-16 units without NUL. Revision zero creates a draft. Matching content is idempotent. Each accepted change increments the revision. Timestamps use UTC ISO strings. Attempts are self-reported practice results. The server never evaluates submitted code.

Errors use a JSON object with an error string. 400 malformed fields, 401 missing or expired guest, 403 foreign origin, 404 unknown resource, 409 conflict, 413 size limit, 415 unsupported type or encoding, 429 request limit, 503 storage failure. Responses use no-store. The rate limit is 180 requests per minute per IP in one process.

Example from a browser on the application origin

```js
await fetch('/api/v1/session', {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: '{}'
})
const progress = await fetch('/api/v1/progress').then(r => r.json())
```
