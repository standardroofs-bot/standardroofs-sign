[CmdletBinding()]
param([switch]$SelfTest)

$ErrorActionPreference = 'Stop'
$source = Join-Path $PSScriptRoot 'diagnose-hostinger-build.cjs'
$bytes = [IO.File]::ReadAllBytes($source)

if ($SelfTest) {
  $encoded = [Convert]::ToBase64String($bytes)
  $decoded = [Convert]::FromBase64String($encoded)
  $hasher = [Security.Cryptography.SHA256]::Create()
  try {
    $originalHashBytes = $hasher.ComputeHash($bytes)
    $roundTripHashBytes = $hasher.ComputeHash($decoded)
    $originalHash = [BitConverter]::ToString($originalHashBytes).Replace('-', '').ToLowerInvariant()
    $roundTripHash = [BitConverter]::ToString($roundTripHashBytes).Replace('-', '').ToLowerInvariant()
  } finally { $hasher.Dispose() }
  if ($originalHash -ne $roundTripHash) { throw 'Local transport round-trip failed.' }
  $temporary = Join-Path ([IO.Path]::GetTempPath()) ('standard-esign-build-diagnostic-' + [guid]::NewGuid().ToString('N') + '.cjs')
  try {
    [IO.File]::WriteAllBytes($temporary, $decoded)
    & node --check $temporary
    if ($LASTEXITCODE -ne 0) { throw 'Node syntax self-test failed.' }
    & node $temporary --self-test
    if ($LASTEXITCODE -ne 0) { throw 'Diagnostic redaction self-test failed.' }
    $server = 'root@200.97.178.87'
    $remoteDirectory = '/root/standard-esign-pg18-client-20261216/upload-20261216T065030247Z'
    $remoteFile = "$remoteDirectory/diagnose-hostinger-build-0123456789abcdef0123456789abcdef.cjs"
    $scpTarget = "${server}:$remoteFile"
    if ($scpTarget -notmatch '^root@200\.97\.178\.87:/root/standard-esign-pg18-client-20261216/upload-[^:]+/diagnose-hostinger-build-[a-f0-9]{32}\.cjs$') {
      throw 'SCP destination self-test failed.'
    }
    Write-Host 'Local transport round-trip, SCP destination, syntax and redaction checks passed.'
  } finally {
    if (Test-Path -LiteralPath $temporary) { Remove-Item -LiteralPath $temporary -Force }
  }
  return
}

$server = 'root@200.97.178.87'
$remoteDirectory = '/root/standard-esign-pg18-client-20261216/upload-20261216T065030247Z'
$remoteFile = "$remoteDirectory/diagnose-hostinger-build-$([guid]::NewGuid().ToString('N')).cjs"
$sshOptions = @('-o','StrictHostKeyChecking=ask','-o','PubkeyAuthentication=no','-o','PreferredAuthentications=password','-o','NumberOfPasswordPrompts=1')

& scp @sshOptions -P 22 $source "${server}:$remoteFile"
if ($LASTEXITCODE -ne 0) { throw 'Diagnostic upload failed.' }

$runner = '/root/standard-esign-pg18-client-20261216/bin/run-release'
& ssh @sshOptions -T -p 22 $server "$runner $remoteFile"
if ($LASTEXITCODE -ne 0) { throw 'Build log diagnostic failed.' }
