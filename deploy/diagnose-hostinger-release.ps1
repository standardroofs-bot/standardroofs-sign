[CmdletBinding()]
param([switch]$VerifyBackup)
$ErrorActionPreference = 'Stop'
$source = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'hostinger-release-diagnostic.cjs'))
$encoded = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($source))
$argsSuffix = if ($VerifyBackup) { ' - --verify-backup' } else { '' }
$remote = "printf '%s' '$encoded' | base64 -d | /root/standard-esign-pg18-client-20261216/bin/run-release$argsSuffix"
& ssh -T -p 22 -o StrictHostKeyChecking=ask -o PubkeyAuthentication=no -o PreferredAuthentications=password -o NumberOfPasswordPrompts=1 root@200.97.178.87 $remote
if ($LASTEXITCODE -ne 0) { throw 'Read-only diagnostic requires review.' }
