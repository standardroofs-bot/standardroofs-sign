[CmdletBinding()]
param([string]$SshTarget = 'root@200.97.178.87', [int]$SshPort = 22)

$ErrorActionPreference = 'Stop'
$source = Join-Path $PSScriptRoot 'hostinger-postgres-discovery.cjs'
if (-not (Test-Path -LiteralPath $source)) { throw 'Missing discovery helper.' }
$encoded = [Convert]::ToBase64String([IO.File]::ReadAllBytes($source))
$remote = "printf '%s' '$encoded' | base64 -d | node"
Write-Host 'Read-only PostgreSQL and backup capability check. SSH prompts privately.'
Write-Host 'Host-key verification is enabled. Verify any new fingerprint with Hostinger.'
& ssh -T -p $SshPort -o StrictHostKeyChecking=ask -o PubkeyAuthentication=no -o PreferredAuthentications=password -o BatchMode=no -o NumberOfPasswordPrompts=1 -o ConnectTimeout=15 $SshTarget $remote
if ($LASTEXITCODE -ne 0) { throw "Discovery exited with code $LASTEXITCODE. No production changes were requested." }

# Probe from the owner's Windows network without sending application data.
$client = [System.Net.Sockets.TcpClient]::new()
try {
  $connection = $client.ConnectAsync('200.97.178.87', 3030)
  if ($connection.Wait(5000) -and $client.Connected) {
    Write-Host 'port_3030_reachable_from_this_network=true'
  } else {
    Write-Host 'port_3030_reachable_from_this_network=false'
  }
} catch {
  Write-Host 'port_3030_reachable_from_this_network=false'
} finally {
  $client.Dispose()
}
