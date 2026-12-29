# Dependency roles

Exact direct versions live in package.json. The npm lockfile resolves the full graph. Node 24.20.0 and npm 11.19.0 were used during initial development. ESLint 9 was replaced after npm reported its support status.

- React, React DOM and React Router DOM handle rendering, browser navigation and deep links.
- CodeMirror and its HTML, CSS and JavaScript modes provide editing, keyboard controls and highlighting. The final editor decision depends on the comparison.
- parse5, css-tree and Acorn parse inputs into data structures for the restricted lab. Zod validates request and persistence boundaries.
- Express serves JSON and static assets. Helmet sets headers, express-rate-limit bounds requests and pg handles parameterized PostgreSQL queries.
- TypeScript and @types packages support static checks. tsx executes development and migration scripts. ESLint, typescript-eslint and Prettier handle code quality.
- Vite and its React plugin build browser assets. Vitest and the V8 provider run tests and report domain coverage. Supertest exercises HTTP routes, Testing Library and jsdom exercise components, Playwright and axe inspect real browser workflows.
- The editor comparison uses a separate local Monaco installation. Browser and media utilities are development tools. Use npm audit and npm sbom for release inspection.
