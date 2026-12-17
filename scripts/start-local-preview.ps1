[CmdletBinding()]
param(
  [int]$Port = 3032,
  [string]$BindAddress = '127.0.0.1',
  [switch]$BuildOnly
)

$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $repoRoot
. (Join-Path $PSScriptRoot 'preview-common.ps1')
if (-not $BuildOnly) { Assert-PreviewPortAvailable $Port }

# Each build gets its own directory, so an older preview can keep serving safely.
# Serialize builds because Next also writes shared TypeScript metadata.
try {
  $buildLock = [System.IO.File]::Open((Join-Path $repoRoot '.preview-build.lock'), 'OpenOrCreate', 'ReadWrite', 'None')
} catch {
  throw 'Another preview build is running. Wait for it to finish and try again.'
}
$previousDistDir = $env:NEXT_DIST_DIR
$nextEnvPath = Join-Path $repoRoot 'next-env.d.ts'
$previousNextEnv = if (Test-Path -LiteralPath $nextEnvPath) { [System.IO.File]::ReadAllBytes($nextEnvPath) } else { $null }
try {
  $buildName = '.next-preview-3032-' + [DateTime]::UtcNow.ToString('yyyyMMddHHmmss') + '-' + [guid]::NewGuid().ToString('N')
  $env:NEXT_DIST_DIR = $buildName
  Write-Host "Building isolated preview in $buildName"
  npm run build
  if ($LASTEXITCODE -ne 0) { throw "Build failed with exit code $LASTEXITCODE. Preview was not started." }
  Publish-PreviewBuild $buildName
} finally {
  # Next adds the generated types directory to the shared tsconfig; remove only our entry.
  if ($buildName) { & node (Join-Path $PSScriptRoot 'clean-preview-metadata.mjs') $buildName }
  if ($null -ne $previousNextEnv -and (Test-Path -LiteralPath $nextEnvPath)) {
    $currentNextEnv = [System.IO.File]::ReadAllText($nextEnvPath)
    if ($buildName -and $currentNextEnv.Contains($buildName)) { [System.IO.File]::WriteAllBytes($nextEnvPath, [byte[]]$previousNextEnv) }
  }
  if ($null -eq $previousDistDir) { Remove-Item Env:NEXT_DIST_DIR -ErrorAction SilentlyContinue }
  else { $env:NEXT_DIST_DIR = $previousDistDir }
  $buildLock.Dispose()
}

if ($BuildOnly) {
  Write-Host "Preview build published: $buildName"
  return
}
& (Join-Path $PSScriptRoot 'serve-built-preview.ps1') -Port $Port -BindAddress $BindAddress -BuildDirectory $buildName
