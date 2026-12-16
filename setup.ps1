# Run from the airlab repo root after copying the kit files there.
if (-not (Test-Path .git)) { Write-Error "Run this inside the airlab repo root."; exit 1 }
New-Item -ItemType Directory -Force notes | Out-Null
$ex = ".git/info/exclude"
$entries = "CLAUDE.md","AGENTS.md","CONTEXT.md","PROMPTS.md","SETUP.md","setup.sh","setup.ps1","notes/"
$current = if (Test-Path $ex) { Get-Content $ex } else { @() }
foreach ($e in $entries) { if ($current -notcontains $e) { Add-Content -Path $ex -Value $e -Encoding ascii } }
Write-Host "Local excludes set. git status should list none of the kit files:"
git status --short
