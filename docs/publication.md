# Publication procedure

The authorized destination is `https://github.com/SaiPraneeth9955/skilllab`. The initial account check matched the owner and the repository lookup returned 404. Confirm availability before creation. Git Credential Manager is installed. The GitHub connector can inspect repositories and workflow runs but lacks repository creation. The commands below require GitHub CLI or an equivalent authorized repository creation step in GitHub.

## Published release

The [public repository](https://github.com/SaiPraneeth9955/skilllab) was created through the GitHub API using the authenticated Git account. The public main branch matched [61753a8](https://github.com/SaiPraneeth9955/skilllab/commit/61753a829782f2c918c58002ad49199607f25d4c). The [hosted run](https://github.com/SaiPraneeth9955/skilllab/actions/runs/53097188490) passed and uploaded browser results. The [release record](../evidence/public-release.json) captures the exact checks. Later documentation revisions have their own commit and workflow identities.

## Before publication

The user authorized publication of the full public Git history, documentation, screenshots, video and PDF after successful Narrator verification and safety checks. The [release review](release-review.md) records the listening results and the history inspection. Check the current release ledger and confirm the intended commit. Keep the local database, private comparison, ignored files and backup out of the repository. The hosted application requires its own scope and authorization.

```powershell
git status --short --branch
git diff --check HEAD
git rev-parse HEAD
git remote -v
node scripts/preflight.mjs
gh auth status
gh api user --jq .login
```

## After successful Narrator and safety checks

Run the following PowerShell commands from the clean SkillLab root. Stop if the repository exists, the authenticated account differs, the local commit differs from the approved one or a command fails. No force push is required.

```powershell
$skilllabRepo = 'SaiPraneeth9955/skilllab'
$skilllabSha = (git rev-parse HEAD).Trim()
if (git status --porcelain) { throw 'Working tree changed' }
if ((gh api user --jq .login) -ne 'SaiPraneeth9955') { throw 'Account mismatch' }
gh repo create $skilllabRepo --public --description 'Interactive HTML, CSS and JavaScript practice with React and PostgreSQL'
if ($LASTEXITCODE -ne 0) { throw 'Repository creation failed' }
git remote add origin "https://github.com/$skilllabRepo.git"
if ($LASTEXITCODE -ne 0) { throw 'Remote configuration failed' }
git push -u origin HEAD:refs/heads/main
if ($LASTEXITCODE -ne 0) { throw 'Push failed' }
gh repo edit $skilllabRepo --default-branch main
gh repo view $skilllabRepo --json visibility,url,defaultBranchRef
$skilllabHead = (git ls-remote origin refs/heads/main).Split()[0]
if ($skilllabHead -ne $skilllabSha) { throw 'Remote SHA mismatch' }
gh run list -R $skilllabRepo --commit $skilllabSha --workflow verify.yml --json databaseId,headSha,status,conclusion,url
```

After the workflow appears, verify the exact run and every required job. Check the public URL without authentication. Use the GitHub connector for the same commit and workflow checks if the CLI is unavailable.

```powershell
$skilllabRun = gh run list -R $skilllabRepo --commit $skilllabSha --workflow verify.yml --limit 1 --json databaseId --jq '.[0].databaseId'
if (!$skilllabRun) { throw 'No workflow run yet' }
gh run watch $skilllabRun -R $skilllabRepo --exit-status
gh run view $skilllabRun -R $skilllabRepo --json headSha,status,conclusion,jobs,url
$skilllabPublic = Invoke-RestMethod "https://api.github.com/repos/$skilllabRepo"
if ($skilllabPublic.private -or $skilllabPublic.default_branch -ne 'main') { throw 'Public visibility check failed' }
git -c credential.helper= clone "https://github.com/$skilllabRepo.git" skilllab-checkout/public
if ((git -C skilllab-checkout/public rev-parse HEAD) -ne $skilllabSha) { throw 'Checkout mismatch' }
Set-Location skilllab-checkout/public
node scripts/preflight.mjs
npm ci
```

Use fresh isolated database names and the [operations guide](operations.md) for migration, production build and a representative workflow. Recheck resources between intensive tasks. Record the public repository URL, exact SHA, workflow run URL, job results, checkout evidence and deployment status. A subsequent documentation commit requires its own SHA and workflow verification.
