[CmdletBinding()]
param([int]$Port = 3032)

$ErrorActionPreference = 'Stop'
if ($Port -lt 1 -or $Port -gt 65535) { throw 'Invalid port.' }
$listeners = @(Get-NetTCPConnection -State Listen -LocalPort $Port -ErrorAction SilentlyContinue)
if (-not $listeners.Count) { Write-Host "Port ${Port}: no visible listener" }
foreach ($listener in $listeners) {
  $process = Get-Process -Id $listener.OwningProcess -ErrorAction SilentlyContinue
  Write-Host "Listener: $($listener.LocalAddress):$Port PID=$($listener.OwningProcess) process=$($process.ProcessName)"
}
foreach ($hostName in @('localhost', '127.0.0.1', '[::1]')) {
  $base = "http://${hostName}:$Port"
  try {
    $page = Invoke-WebRequest -Uri "$base/" -UseBasicParsing -TimeoutSec 10
    Write-Host "${base}/ HTTP $($page.StatusCode)"
    $assets = @([regex]::Matches($page.Content, '["''](/_next/static/[^"''?]+\.(?:js|css))(?:\?[^"'']*)?["'']') | ForEach-Object { $_.Groups[1].Value } | Select-Object -Unique -First 8)
    $failed = 0
    foreach ($asset in $assets) {
      try { $response = Invoke-WebRequest -Uri "$base$asset" -UseBasicParsing -TimeoutSec 10; if ($response.StatusCode -ne 200) { $failed++ } }
      catch { $failed++ }
    }
    Write-Host "Static assets checked=$($assets.Count) failed=$failed"
  } catch { Write-Host "${base}/ unavailable ($($_.Exception.GetType().Name))" }
}
Write-Host 'No processes or configuration were changed.'
