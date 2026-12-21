# Fetches the Nasdaq split calendar (reachable from a home connection, not from cloud
# servers) and pushes it to the repo when it changed. Run by a Windows scheduled task.
$ErrorActionPreference = "Stop"
$repo = Split-Path -Parent $PSScriptRoot
Set-Location $repo
$log = Join-Path $repo "publish.log"
function Log($msg) { "$(Get-Date -Format s) $msg" | Add-Content -Path $log }

try {
    $null = git pull --rebase --autostash -q 2>&1
    if ($LASTEXITCODE -ne 0) { throw "git pull failed" }

    $tmp = Join-Path $repo "splits-calendar.new.json"
    node scripts/fetch.js $tmp
    if ($LASTEXITCODE -ne 0) { throw "nasdaq fetch failed" }

    $rows = (Get-Content -Raw $tmp | ConvertFrom-Json).Count
    if ($rows -lt 50) { throw "calendar has only $rows rows, not publishing" }
    Move-Item -Force $tmp (Join-Path $repo "splits-calendar.json")

    if (git status --porcelain splits-calendar.json) {
        git add splits-calendar.json
        git -c user.name="splits-bot" -c user.email="splits-bot@users.noreply.github.com" commit -q -m "Update splits calendar"
        git push -q 2>&1 | Out-Null
        if ($LASTEXITCODE -ne 0) { throw "git push failed" }
        Log "published $rows splits"
    } else {
        Log "no change ($rows splits)"
    }
} catch {
    Log "ERROR: $($_.Exception.Message)"
    exit 1
}
