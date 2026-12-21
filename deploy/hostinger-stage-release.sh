#!/bin/sh
set -eu
umask 077
base=/root/standard-esign-pg18-client-20261216
upload=$base/upload-20261221T073808320Z
runner=$base/bin/run-release
archive=$upload/standard-esign-20261221T121704273Z.tar.gz
sha=748a5141274ceeb964385ef5506c1da86cc73ae6ee899500c15a6a42efc90d1c
[ "$(id -u)" = 0 ] && [ -f "$base/ready" ] || { echo 'Client preparation required'; exit 1; }
backup=${1:-}
if [ -z "$backup" ]; then
  if ! result=$("$runner" "$upload/hostinger-release-ops.cjs" backup --confirm-dedicated-database); then
    printf '%s\n' "$result"
    exit 1
  fi
  printf '%s\n' "$result"
  backup=$(printf '%s\n' "$result" | sed -n 's/^Backup completed at \(\/var\/backups\/standard-esign\/[0-9TZ]*\)$/\1/p')
fi
case "$backup" in /var/backups/standard-esign/*) backup_id=${backup#/var/backups/standard-esign/} ;; *) echo 'Invalid backup path'; exit 1 ;; esac
case "$backup_id" in ''|*[!0-9TZ]*) echo 'Invalid backup identifier'; exit 1 ;; esac
[ -d "$backup" ] || { echo 'Backup directory unavailable'; exit 1; }
"$runner" "$upload/hostinger-release-ops.cjs" prepare --backup "$backup" --archive "$archive" --sha256 "$sha" --approve-isolated-staging
printf 'STAGE_BACKUP=%s\n' "$backup"
