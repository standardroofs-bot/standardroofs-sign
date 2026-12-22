[CmdletBinding()]
param([switch]$PrepareStage, [switch]$ResumeStage, [switch]$RepairStage, [switch]$ConfirmDedicatedDatabase)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $root
$server = 'root@200.97.178.87'
$sshOptions = @('-o','StrictHostKeyChecking=ask','-o','PubkeyAuthentication=no','-o','PreferredAuthentications=password','-o','NumberOfPasswordPrompts=1')
$base = '/root/standard-esign-pg18-client-20261216'
$upload = "$base/upload-20261221T073808320Z"
$archive = 'artifacts\release-packages\standard-esign-20261222T064745150Z.tar.gz'
$sha = '6e6d050fc546bb243e8d0423b0473503c5bb2949a801b34127f74e050ab1eeed'
$stateFile = Join-Path $PSScriptRoot '.hostinger-release-state.json'
if (($PrepareStage.IsPresent -and $ResumeStage.IsPresent) -or ($PrepareStage.IsPresent -and $RepairStage.IsPresent) -or
    ($ResumeStage.IsPresent -and $RepairStage.IsPresent)) { throw 'Choose one staging action.' }
if (($PrepareStage -or $ResumeStage -or $RepairStage) -and -not $ConfirmDedicatedDatabase) {
  throw 'Confirm the PostgreSQL database is dedicated to Standard eSign before staging.'
}
if ($PrepareStage -or $ResumeStage) {
  if ($PrepareStage -and (Test-Path -LiteralPath $stateFile)) { throw 'A release state file already exists. Review it before starting another stage.' }
  if ((Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash.ToLowerInvariant() -ne $sha) { throw 'Release archive checksum mismatch.' }
}
$backup = '/var/backups/standard-esign/20261221T063758819Z'
if ($RepairStage) {
  & scp @sshOptions -P 22 (Join-Path $PSScriptRoot 'hostinger-release-ops.cjs') "${server}:$upload/hostinger-release-ops.cjs"
  if ($LASTEXITCODE -ne 0) { throw 'Could not upload the stage repair helper. The verified stage data is preserved.' }
  $remoteRepair = "$base/bin/run-release '$upload/hostinger-release-ops.cjs' repair-stage --backup '$backup' --repair-verified-stage"
  & ssh @sshOptions -T -p 22 $server $remoteRepair
  if ($LASTEXITCODE -ne 0) { throw 'Stage process repair failed. Production and the verified backup are unchanged.' }
  @{ backup = $backup; ops = "$upload/hostinger-release-ops.cjs"; runner = "$base/bin/run-release"; archiveSha256 = $sha } |
    ConvertTo-Json | Set-Content -LiteralPath $stateFile -Encoding utf8
  Write-Host 'Verified stage process restarted. Open the preview and review the updated pages.'
  return
}
if ($ResumeStage) {
  & scp @sshOptions -P 22 (Join-Path $PSScriptRoot 'hostinger-release-ops.cjs') (Join-Path $PSScriptRoot 'hostinger-stage-release.sh') $archive "${server}:$upload/"
  if ($LASTEXITCODE -ne 0) { throw 'Release upload failed. The verified backup and current stage are preserved.' }
  # Resume from a fresh production backup so a second cutover never relies on
  # the snapshot captured before the prior deployment.
  $remoteStage = "$base/bin/run-release '$upload/hostinger-release-ops.cjs' stop-stage --stop-owned-stage && tr -d '\r' < '$upload/hostinger-stage-release.sh' | sh"
  $output = & ssh @sshOptions -T -p 22 $server $remoteStage | Tee-Object -Variable stageOutput
  if ($LASTEXITCODE -ne 0) { throw 'Stage resume failed. The verified backup remains in place; review the read-only diagnostic before retrying.' }
  $stageBackup = [regex]::Match(($stageOutput -join "`n"), '(?m)^STAGE_BACKUP=(/var/backups/standard-esign/[0-9TZ]+)\s*$').Groups[1].Value
  if (-not $stageBackup) { throw 'Stage completion marker missing. Review private server state.' }
  @{ backup = $stageBackup; ops = "$upload/hostinger-release-ops.cjs"; runner = "$base/bin/run-release"; archiveSha256 = $sha } |
    ConvertTo-Json | Set-Content -LiteralPath $stateFile -Encoding utf8
  Write-Host 'Isolated staging resumed from the verified backup. Review the stage before cutover.'
  return
}
$shell = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'prepare-pg18-client.sh')).Replace("`r`n","`n")
$encoded = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($shell))
& ssh @sshOptions -T -p 22 $server "printf '%s' '$encoded' | base64 -d | sh"
if ($LASTEXITCODE -ne 0) { throw 'Client preparation failed. Review the private server directory with your operator.' }
if (-not $PrepareStage) {
  Write-Host 'Client preparation complete. Confirm the database scope before starting isolated staging.'
  return
}
& ssh @sshOptions -T -p 22 $server "mkdir -m 700 '$upload'"
if ($LASTEXITCODE -ne 0) { throw 'Upload directory already exists or could not be created. Review the existing release before retrying.' }
& scp @sshOptions -P 22 (Join-Path $PSScriptRoot 'hostinger-release-ops.cjs') (Join-Path $PSScriptRoot 'hostinger-stage-release.sh') $archive "${server}:$upload/"
if ($LASTEXITCODE -ne 0) { throw 'Release upload failed. Preserve the private upload directory for review.' }
$output = & ssh @sshOptions -T -p 22 $server "tr -d '\r' < '$upload/hostinger-stage-release.sh' | sh" | Tee-Object -Variable stageOutput
if ($LASTEXITCODE -ne 0) { throw 'Backup or isolated staging failed. Review private server logs before retrying.' }
$backup = [regex]::Match(($stageOutput -join "`n"), '(?m)^STAGE_BACKUP=(/var/backups/standard-esign/[0-9TZ]+)\s*$').Groups[1].Value
if (-not $backup) { throw 'Stage completion marker missing. Review private server state.' }
@{ backup = $backup; ops = "$upload/hostinger-release-ops.cjs"; runner = "$base/bin/run-release"; archiveSha256 = $sha } |
  ConvertTo-Json | Set-Content -LiteralPath $stateFile -Encoding utf8
Write-Host 'Isolated staging completed. Review the stage and obtain explicit cutover approval.'
