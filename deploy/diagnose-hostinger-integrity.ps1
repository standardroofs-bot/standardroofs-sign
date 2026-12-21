[CmdletBinding()]
param([switch]$SelfTest)
$ErrorActionPreference = 'Stop'
$source = Join-Path $PSScriptRoot 'diagnose-hostinger-integrity.cjs'
$bytes = [IO.File]::ReadAllBytes($source)
$temp = Join-Path ([IO.Path]::GetTempPath()) ('standard-esign-integrity-' + [guid]::NewGuid().ToString('N') + '.cjs')
try {
  $encoded = [Convert]::ToBase64String($bytes)
  $decoded = [Convert]::FromBase64String($encoded)
  $sha = [Security.Cryptography.SHA256]::Create()
  try {
    $originalHashBytes = $sha.ComputeHash($bytes)
    $roundTripHashBytes = $sha.ComputeHash($decoded)
    $originalHash = [BitConverter]::ToString($originalHashBytes).Replace('-', '').ToLowerInvariant()
    $roundTripHash = [BitConverter]::ToString($roundTripHashBytes).Replace('-', '').ToLowerInvariant()
    if ($originalHash -ne $roundTripHash) {
      throw 'Diagnostic transport round-trip failed.'
    }
  } finally { $sha.Dispose() }
  [IO.File]::WriteAllBytes($temp, $decoded)
  & node --check $temp
  if ($LASTEXITCODE -ne 0) { throw 'Diagnostic Node syntax check failed.' }
  & node $temp --self-test
  if ($LASTEXITCODE -ne 0) { throw 'Diagnostic redaction self-test failed.' }
  if ($SelfTest) { Write-Host 'Local transport, syntax and redaction self-tests passed.'; return }

  $server = 'root@200.97.178.87'
  $remoteDirectory = '/root/standard-esign-pg18-client-20261216/upload-20261216T065030247Z'
  $remoteFile = "$remoteDirectory/diagnose-hostinger-integrity-$([guid]::NewGuid().ToString('N')).cjs"
  $sshOptions = @('-o','StrictHostKeyChecking=ask','-o','PubkeyAuthentication=no','-o','PreferredAuthentications=password','-o','NumberOfPasswordPrompts=1')
  & scp @sshOptions -P 22 $temp "${server}:$remoteFile"
  if ($LASTEXITCODE -ne 0) { throw 'Sanitized diagnostic upload failed.' }
  $runner = '/root/standard-esign-pg18-client-20261216/bin/run-release'
  & ssh @sshOptions -T -p 22 $server "$runner $remoteFile"
  if ($LASTEXITCODE -ne 0) { throw 'Read-only diagnostic did not complete. Share only its sanitized output.' }
} finally {
  if (Test-Path -LiteralPath $temp) { Remove-Item -LiteralPath $temp -Force }
}
