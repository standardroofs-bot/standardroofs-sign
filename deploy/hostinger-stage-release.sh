#!/bin/sh
set -eu
umask 077
base=/root/standard-esign-pg18-client-20261216
upload=$base/upload-20261216T065030247Z
runner=$base/bin/run-release
archive=$upload/standard-esign-20261216T065030247Z.tar.gz
sha=5a13709456207b437d80d3a068949b7c6c9762091eb6a9b59d4c88f7ecea9356
[ "$(id -u)" = 0 ] && [ -f "$base/ready" ] || { echo 'Client preparation required'; exit 1; }
if ! result=$("$runner" "$upload/hostinger-release-ops.cjs" backup --confirm-dedicated-database); then
  printf '%s\n' "$result"
  exit 1
fi
printf '%s\n' "$result"
backup=$(printf '%s\n' "$result" | sed -n 's/^Backup completed at \(\/var\/backups\/standard-esign\/[0-9TZ]*\)$/\1/p')
[ -n "$backup" ] || { echo 'Backup path unavailable'; exit 1; }
"$runner" "$upload/hostinger-release-ops.cjs" prepare --backup "$backup" --archive "$archive" --sha256 "$sha" --approve-isolated-staging
printf 'STAGE_BACKUP=%s\n' "$backup"
