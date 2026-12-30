# Operations

Use Node 24.20.0, npm 11.19.0 and PostgreSQL 17. Run from the repository root. Confirm 6144 MiB available before intensive workloads and keep 4096 MiB free. The PowerShell setup initializes a separate cluster on 127.0.0.1 port 55437. Existing PostgreSQL installations can use a dedicated database and a separate test database ending in _test. Set DATABASE_URL and TEST_DATABASE_URL in an ignored .env file. The local script creates .local/db.env. Environment values take precedence.

```powershell
node scripts/preflight.mjs
npm ci
pwsh -NoProfile -File scripts/local-postgres.ps1
npm run db:migrate
npm run build
npm start
```

The production server listens on 127.0.0.1:4173. Verify /api/v1/health and /exercises/toolbar. For development start the API with APP_ORIGIN set to http://127.0.0.1:5173 and run npm run dev separately. The Vite proxy forwards API traffic to port 4173. For browser tests stop the application first so Playwright can own its production server. Use dedicated test data.

```powershell
npm run format:check
npm run lint
npm run typecheck
npm run test:coverage
npx playwright install chromium firefox webkit
npm run test:e2e
node scripts/inventory.mjs
npm audit
```

Use npm run db:migrate again after interruption. Check port conflicts, matching origin, DB availability and the migration output before retrying. A guest cookie expires after 30 days. A new guest receives a separate workspace. Expired rows persist until an operator performs approved retention maintenance. Keep local state and credentials private. For a local draft conflict compare both versions before selecting one. A failed submission should be retried with its original ID.

## Backup and restoration

With PostgreSQL client tools installed, configure PGHOST, PGPORT, PGUSER and a protected password file outside the repository. Use a fresh, private backup path. Stop writes before comparing row counts.

```powershell
pg_dump -Fc -d skilllab -f .local/skilllab.backup
createdb skilllab_restore_check
pg_restore --exit-on-error -d skilllab_restore_check .local/skilllab.backup
psql -d skilllab_restore_check -c "SELECT count(*) FROM attempts"
```

Compare all table counts and verify a known guest's progress and drafts in the isolated restore. Protect the archive as learner data. The local Windows binary bundle does not include pg_dump or pg_restore. A separate [logical restore drill](../evidence/restore.json) used a JSON snapshot of synthetic records. All ten tables matched in a fresh database, and the application read the restored draft and progress. The pg_dump and pg_restore commands remain untested.

Stop the local cluster with pwsh -NoProfile -File scripts/local-postgres.ps1 -Stop. Use the same -Bin path when reusing a PostgreSQL installation. The [independent checkout](../evidence/checkout.json) used npm ci, an isolated fresh database and the production build. Use a visible checkout directory. Express can reject the index file when the absolute path contains a hidden folder such as .local. The CI workflow provisions a disposable PostgreSQL service.
