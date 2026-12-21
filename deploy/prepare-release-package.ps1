[CmdletBinding()]
param([string]$Candidate = 'artifacts/release-candidates/standard-esign-20261216T065030247Z')

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $root
$candidateRoot = (Resolve-Path -LiteralPath $Candidate).Path
$allowedRoot = (Resolve-Path -LiteralPath 'artifacts/release-candidates').Path
if (-not $candidateRoot.StartsWith($allowedRoot + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) {
  throw 'Candidate must be inside artifacts/release-candidates.'
}
$manifest = Get-Content -LiteralPath (Join-Path $candidateRoot 'source-manifest.json') -Raw | ConvertFrom-Json
$actual = @(Get-ChildItem -LiteralPath $candidateRoot -Recurse -Force)
if (@($actual | Where-Object { $_.Attributes -band [IO.FileAttributes]::ReparsePoint }).Count) { throw 'Candidate contains links.' }
if (@($actual | Where-Object { -not $_.PSIsContainer }).Count -ne ($manifest.files.Count + 1)) { throw 'Candidate contains unlisted files.' }
foreach ($entry in $manifest.files) {
  $file = [IO.Path]::GetFullPath((Join-Path $candidateRoot $entry.path))
  if (-not $file.StartsWith($candidateRoot + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) { throw 'Invalid manifest path.' }
  if ($entry.path -match '(^|/)(\.env(?:\.|$)|storage/|node_modules/|\.next/)|\.db(?:$|-)') { throw 'Excluded file in candidate.' }
  if ((Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash.ToLowerInvariant() -ne $entry.sha256) { throw 'Candidate hash mismatch.' }
}
$outDir = Join-Path $root 'artifacts/release-packages'
[IO.Directory]::CreateDirectory($outDir) | Out-Null
$archive = Join-Path $outDir ((Split-Path $candidateRoot -Leaf) + '.tar.gz')
if (Test-Path -LiteralPath $archive) { throw 'Archive already exists. Preserve it or choose a new candidate.' }
& tar -czf $archive -C $candidateRoot .
if ($LASTEXITCODE -ne 0) { throw 'Archive creation failed.' }
$digest = (Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash.ToLowerInvariant()
Write-Host "Archive: $archive"
Write-Host "SHA256: $digest"
