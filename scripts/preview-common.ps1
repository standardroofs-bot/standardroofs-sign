$ErrorActionPreference = 'Stop'

function Assert-PreviewPortAvailable([int]$Port) {
  if ($Port -lt 1 -or $Port -gt 65535) { throw 'Port must be between 1 and 65535.' }
  $listeners = Get-NetTCPConnection -State Listen -LocalPort $Port -ErrorAction SilentlyContinue
  if ($listeners) {
    $owners = ($listeners | Select-Object -ExpandProperty OwningProcess -Unique) -join ', '
    throw "Port $Port is already listening (PID $owners). Inspect the process before stopping it; this script never stops listeners."
  }
}

function Assert-PreviewBuildDirectory([string]$Directory) {
  if ($Directory -notmatch '^\.next-preview-3032(?:-[a-zA-Z0-9-]+)?$') {
    throw 'Invalid preview build directory.'
  }
  if (-not (Test-Path -LiteralPath (Join-Path $Directory 'BUILD_ID'))) {
    throw "No completed preview build found in $Directory. Run .\scripts\start-local-preview.ps1 first."
  }
}

function Get-PreviewBuildDirectory {
  $manifest = '.preview-build.json'
  if (Test-Path -LiteralPath $manifest) {
    $entry = Get-Content -LiteralPath $manifest -Raw | ConvertFrom-Json
    $directory = [string]$entry.directory
  } else {
    # Support the previously built isolated preview until a new build is published.
    $directory = '.next-preview-3032'
  }
  Assert-PreviewBuildDirectory $directory
  return $directory
}

function Publish-PreviewBuild([string]$Directory) {
  Assert-PreviewBuildDirectory $Directory
  $temporary = '.preview-build-' + [guid]::NewGuid().ToString('N') + '.tmp'
  $manifest = '.preview-build.json'
  @{ directory = $Directory; builtAtUtc = [DateTime]::UtcNow.ToString('o') } |
    ConvertTo-Json | Set-Content -LiteralPath $temporary -Encoding UTF8
  if (Test-Path -LiteralPath $manifest) {
    [System.IO.File]::Replace((Join-Path (Get-Location).Path $temporary), (Join-Path (Get-Location).Path $manifest), [System.Management.Automation.Language.NullString]::Value)
  } else {
    Move-Item -LiteralPath $temporary -Destination $manifest
  }
}
