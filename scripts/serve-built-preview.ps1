[CmdletBinding()]
param(
  [int]$Port = 3032,
  [string]$BindAddress = '127.0.0.1',
  [string]$BuildDirectory
)

$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $repoRoot
. (Join-Path $PSScriptRoot 'preview-common.ps1')
Assert-PreviewPortAvailable $Port
if ([string]::IsNullOrWhiteSpace($BuildDirectory)) { $BuildDirectory = Get-PreviewBuildDirectory }
Assert-PreviewBuildDirectory $BuildDirectory

$nextCli = Join-Path $repoRoot 'node_modules/next/dist/bin/next'
if (-not (Test-Path -LiteralPath $nextCli)) { throw 'Next.js is not installed. Run npm ci, then retry.' }
$previousDistDir = $env:NEXT_DIST_DIR
$env:NEXT_DIST_DIR = $BuildDirectory
try {
  $url = "http://${BindAddress}:$Port"
  Write-Host "Starting Standard eSignature at $url from $BuildDirectory"
  if ($Port -eq 3032) {
    Write-Host 'Open http://localhost:3032 for Google sign-in.'
    Write-Host 'Google callback: http://localhost:3032/api/auth/google/callback'
  }
  else { Write-Host "For Google sign-in, register http://localhost:$Port/api/auth/google/callback and align NEXT_PUBLIC_APP_URL." }
  Write-Host 'Keep this PowerShell window open. Press Ctrl+C to stop this preview.'
  & node $nextCli start --hostname $BindAddress --port $Port
  if ($LASTEXITCODE -ne 0) { throw "Preview server exited with code $LASTEXITCODE." }
} finally {
  if ($null -eq $previousDistDir) { Remove-Item Env:NEXT_DIST_DIR -ErrorAction SilentlyContinue }
  else { $env:NEXT_DIST_DIR = $previousDistDir }
}
