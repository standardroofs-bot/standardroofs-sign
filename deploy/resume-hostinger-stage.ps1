[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $root
$source = Join-Path $PSScriptRoot 'resume-hostinger-stage.cjs'
& node --check $source
if ($LASTEXITCODE -ne 0) { throw 'Stage resume helper syntax check failed.' }
& node $source --self-test
if ($LASTEXITCODE -ne 0) { throw 'Stage resume helper self-test failed.' }

$server = 'root@200.97.178.87'
$remoteDirectory = '/root/standard-esign-pg18-client-20261216/upload-20261216T065030247Z'
$remoteFile = "$remoteDirectory/resume-hostinger-stage-$([guid]::NewGuid().ToString('N')).cjs"
$sshOptions = @('-o','StrictHostKeyChecking=ask','-o','PubkeyAuthentication=no','-o','PreferredAuthentications=password','-o','NumberOfPasswordPrompts=1')

& scp @sshOptions -P 22 $source "${server}:$remoteFile"
if ($LASTEXITCODE -ne 0) { throw 'Stage resume helper upload failed.' }

$runner = '/root/standard-esign-pg18-client-20261216/bin/run-release'
& ssh @sshOptions -T -p 22 $server "$runner $remoteFile"
if ($LASTEXITCODE -ne 0) { throw 'Stage resume stopped. Inspect the private status and run logs before retrying.' }
