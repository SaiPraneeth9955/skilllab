param([string]$Bin,[switch]$Stop)
$ErrorActionPreference='Stop'
Set-Location (Join-Path $PSScriptRoot '..')
$local=Join-Path (Get-Location) '.local'
$data=Join-Path $local 'postgres'
if (!$Bin) { $Bin=Join-Path $local 'pg-bin/node_modules/@embedded-postgres/windows-x64/native/bin' }
if ($Stop) {
    & "$Bin/pg_ctl.exe" -D $data -m fast stop
    exit $LASTEXITCODE
}
node scripts/preflight.mjs
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
if (!(Test-Path "$Bin/postgres.exe")) {
    npm.cmd install --prefix "$local/pg-bin" --no-save --ignore-scripts --no-fund @embedded-postgres/windows-x64@17.12.0-beta.19
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}
if (!(Test-Path "$data/PG_VERSION")) {
    $password=[Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
    $file=Join-Path $local 'init-password'
    New-Item -ItemType Directory -Force $local | Out-Null
    if (Test-Path $file) { throw 'Inspect the previous initialization before continuing.' }
    Set-Content -Encoding utf8NoBOM $file $password
    try {
        & "$Bin/initdb.exe" -D $data -U skilllab -A scram-sha-256 "--pwfile=$file" --no-locale -E UTF8
        if ($LASTEXITCODE -ne 0) { throw 'Could not initialize SkillLab.' }
        $prefix="postgresql://skilllab:${password}@127.0.0.1:55437"
        Set-Content -Encoding utf8NoBOM "$local/db.env" @("DATABASE_URL=$prefix/skilllab","TEST_DATABASE_URL=$prefix/skilllab_test")
    } finally { Remove-Item -LiteralPath $file }
}
& "$Bin/pg_ctl.exe" -D $data status | Out-Null
if ($LASTEXITCODE -ne 0) {
    & "$Bin/pg_ctl.exe" -D $data -l "$local/pg.log" -o '-h 127.0.0.1 -p 55437 -c shared_buffers=32MB -c max_connections=15' -w start
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}
node --env-file=.local/db.env scripts/create-db.mjs
exit $LASTEXITCODE
