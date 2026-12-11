[CmdletBinding()]
param(
    [ValidatePattern('^[A-Za-z0-9-]+/[A-Za-z0-9_.-]+$')]
    [string]$Repository = 'gengmj/stochastic-review-site',
    [switch]$Publish
)
$ErrorActionPreference = 'Stop'
$commands = @(
    "gh repo create $Repository --public --source `"$PSScriptRoot`" --remote origin",
    'git push -u origin main',
    "gh api --method POST repos/$Repository/pages -f build_type=workflow",
    "gh workflow run pages.yml --repo $Repository --ref main"
)
'Publish the committed dist/ directory with GitHub Actions:'
$commands
if (-not $Publish) {
    'Preview only. To publish: .\deploy_github_pages.ps1 -Repository OWNER/REPO -Publish'
    return
}
if ((Read-Host "Type $Repository to create/enable the public site and push main") -cne $Repository) {
    'Cancelled.'
    return
}
function Invoke-Checked([string]$Exe, [string[]]$Arguments) {
    & $Exe @Arguments
    if ($LASTEXITCODE -ne 0) { throw "$Exe failed with exit code $LASTEXITCODE" }
}
Push-Location -LiteralPath $PSScriptRoot
try {
    Invoke-Checked gh @('auth', 'status')
    if (@(git status --porcelain).Length) { throw 'Commit the reviewed changes before publishing.' }
    if ((git branch --show-current) -ne 'main') { throw 'Switch to the committed main branch before publishing.' }
    if ('origin' -notin @(git remote)) {
        Invoke-Checked gh @('repo', 'create', $Repository, '--public', '--source', $PSScriptRoot, '--remote', 'origin')
    } else {
        $remote = git remote get-url origin
        if ($remote -notmatch ('[:/]' + [regex]::Escape($Repository) + '(\.git)?$')) {
            throw "origin does not match $Repository; inspect the remote before publishing."
        }
    }
    # The repository must contain main before the Pages site can be enabled.
    Invoke-Checked git @('push', '-u', 'origin', 'main')
    $hasPages = gh api "repos/$Repository" --jq '.has_pages'
    if ($LASTEXITCODE -ne 0) { throw 'Cannot inspect repository Pages status.' }
    if ($hasPages -ne 'true') {
        Invoke-Checked gh @('api', '--method', 'POST', "repos/$Repository/pages", '-f', 'build_type=workflow')
    } else {
        Invoke-Checked gh @('api', '--method', 'PUT', "repos/$Repository/pages", '-f', 'build_type=workflow')
    }
    # Dispatch after enablement, including the first push to a new repository.
    $dispatched = $false
    for ($attempt = 0; $attempt -lt 5; $attempt++) {
        gh workflow run pages.yml --repo $Repository --ref main
        if ($LASTEXITCODE -eq 0) { $dispatched = $true; break }
        Start-Sleep -Seconds 3
    }
    if (-not $dispatched) { throw 'Pages is enabled; run the pages.yml workflow from GitHub Actions.' }
    "Deployment started: https://github.com/$Repository/actions"
} finally {
    Pop-Location
}
