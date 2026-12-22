[CmdletBinding()]
param(
  [Parameter(Mandatory)][ValidateSet('Cutover','Rollback','RotateAdmin')][string]$Action,
  [switch]$ApproveProductionCutover,
  [switch]$ConfirmStageAccepted,
  [switch]$ConfirmBackupCurrent,
  [switch]$ConfirmAuthenticationAccepted,
  [switch]$ApproveProxyRollback,
  [switch]$ApproveAdminRotation,
  [switch]$ConfirmSessionVersionEnforced,
  [switch]$ConfirmAlternateAdminAccess
)
$ErrorActionPreference = 'Stop'
$state = Get-Content -LiteralPath (Join-Path $PSScriptRoot '.hostinger-release-state.json') -Raw | ConvertFrom-Json
$base = '/root/standard-esign-pg18-client-20261216'
if ($state.backup -notmatch '^/var/backups/standard-esign/[0-9]{8}T[0-9]{9}Z$' -or
    $state.ops -ne "$base/upload-20261221T073808320Z/hostinger-release-ops.cjs" -or
    $state.runner -ne "$base/bin/run-release" -or
    $state.archiveSha256 -ne '6e6d050fc546bb243e8d0423b0473503c5bb2949a801b34127f74e050ab1eeed') {
  throw 'Unexpected release state. Review it privately.'
}
$prefix = "$($state.runner) $($state.ops)"
switch ($Action) {
  'Cutover' {
    if (-not ($ApproveProductionCutover -and $ConfirmStageAccepted -and $ConfirmBackupCurrent -and $ConfirmAuthenticationAccepted)) {
      throw 'Explicit cutover approval and all acceptance confirmations are required.'
    }
    $remote = "$prefix cutover --backup $($state.backup) --approve-production-cutover --confirm-stage-accepted --confirm-backup-current --confirm-authentication-accepted"
  }
  'Rollback' {
    if (-not $ApproveProxyRollback) { throw 'Explicit proxy rollback approval is required.' }
    $remote = "$prefix rollback --backup $($state.backup) --approve-proxy-rollback"
  }
  'RotateAdmin' {
    if (-not ($ApproveAdminRotation -and $ConfirmSessionVersionEnforced -and $ConfirmAlternateAdminAccess)) {
      throw 'Separate administrator rotation approval, tested session enforcement and alternate access are required.'
    }
    $remote = "$prefix rotate-admin --backup $($state.backup) --approve-admin-rotation --confirm-session-version-enforced --confirm-alternate-admin-access"
  }
}
$sshOptions = @('-o','StrictHostKeyChecking=ask','-o','PubkeyAuthentication=no','-o','PreferredAuthentications=password','-o','NumberOfPasswordPrompts=1')
if ($Action -eq 'Cutover') {
  & scp @sshOptions -P 22 (Join-Path $PSScriptRoot 'hostinger-release-ops.cjs') "root@200.97.178.87:$($state.ops)"
  if ($LASTEXITCODE -ne 0) { throw 'Could not upload the cutover helper. The live site was not changed.' }
}
if ($Action -eq 'RotateAdmin') {
  & ssh @sshOptions -t -p 22 root@200.97.178.87 $remote
} else {
  & ssh @sshOptions -T -p 22 root@200.97.178.87 $remote
}
if ($LASTEXITCODE -ne 0) { throw 'Operation stopped. Review private release state before retrying.' }
