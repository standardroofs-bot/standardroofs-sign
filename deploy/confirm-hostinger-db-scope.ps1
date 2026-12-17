[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$source = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'hostinger-db-scope.cjs'))
$encoded = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($source))
$remote = "printf '%s' '$encoded' | base64 -d | /root/standard-esign-pg18-client-20261216/bin/run-release"
& ssh -T -p 22 -o StrictHostKeyChecking=ask -o PubkeyAuthentication=no -o PreferredAuthentications=password -o NumberOfPasswordPrompts=1 root@200.97.178.87 $remote
if ($LASTEXITCODE -ne 0) { throw 'Database scope needs private review. No writes were requested.' }
