#!/bin/sh
set -eu
umask 077
export LC_ALL=C
base=/root/standard-esign-pg18-client-20261216
[ "$(id -u)" = 0 ] || { echo 'Root access required'; exit 1; }
if [ -e "$base" ]; then
  [ -f "$base/ready" ] && [ "$(stat -c %u "$base")" = 0 ] || { echo 'Existing client directory needs private review'; exit 1; }
  "$base/bin/pg_dump" --version | grep -q ' 18\.' || { echo 'Client validation failed'; exit 1; }
  echo 'PostgreSQL 18 client already prepared'
  exit 0
fi
mkdir -m 700 "$base"
mkdir -m 700 "$base/bin" "$base/packages" "$base/native"
mkdir -p /var/backups/standard-esign /var/www/standard-esign-releases
[ "$(readlink -f /var/backups/standard-esign)" = /var/backups/standard-esign ] || exit 1
[ "$(readlink -f /var/www/standard-esign-releases)" = /var/www/standard-esign-releases ] || exit 1
native=false
if command -v apt-get >/dev/null && command -v dpkg-deb >/dev/null &&
   apt-cache policy postgresql-client-18 2>/dev/null | grep -Eq 'Candidate: [0-9]'; then
  if (cd "$base/packages" && apt-get download postgresql-client-18 libpq5) >"$base/download.log" 2>&1; then
    for package in "$base"/packages/*.deb; do dpkg-deb -x "$package" "$base/native"; done
    if [ -x "$base/native/usr/lib/postgresql/18/bin/pg_dump" ]; then native=true; fi
  fi
fi
if [ "$native" = true ]; then
  lib=$(find "$base/native" -name libpq.so.5 -print -quit)
  [ -n "$lib" ] || { echo 'Client library missing'; exit 1; }
  printf '%s\n' "$(dirname "$lib")" > "$base/libdir"
  cat > "$base/bin/pg-client" <<'EOF'
#!/bin/sh
set -eu
base=/root/standard-esign-pg18-client-20261216
tool=$(basename "$0")
case "$tool" in psql|pg_dump|pg_restore|createdb) ;; *) exit 1 ;; esac
LD_LIBRARY_PATH=$(cat "$base/libdir")${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}
export LD_LIBRARY_PATH
exec "$base/native/usr/lib/postgresql/18/bin/$tool" "$@"
EOF
  chmod 700 "$base/bin/pg-client"
  for tool in psql pg_dump pg_restore createdb; do ln -s pg-client "$base/bin/$tool"; done
  if ! "$base/bin/pg_dump" --version | grep -q ' 18\.'; then
    echo 'Extracted client cannot run. Review private client directory'; exit 1
  fi
else
  command -v docker >/dev/null && docker info >/dev/null 2>&1 ||
    { echo 'No available PostgreSQL 18 package or Docker engine. Review private client directory'; exit 1; }
  docker pull postgres:18 >"$base/image-pull.log" 2>&1 ||
    { echo 'Client image pull failed. Review private image-pull log'; exit 1; }
  image=$(docker image inspect --format '{{.Id}}' postgres:18)
  case "$image" in sha256:*) ;; *) echo 'Invalid image identity'; exit 1 ;; esac
  volumes=$(docker image inspect --format '{{range $k, $v := .Config.Volumes}}{{$k}} {{end}}' "$image")
  for volume in $volumes; do
    case "$volume" in /var/lib/postgresql|/var/lib/postgresql/data) ;; *) echo 'Unexpected image volume'; exit 1 ;; esac
  done
  printf '%s\n' "$image" > "$base/image-id"
  cat > "$base/bin/pg-client" <<'EOF'
#!/bin/sh
set -eu
base=/root/standard-esign-pg18-client-20261216
tool=$(basename "$0")
case "$tool" in psql|pg_dump|pg_restore|createdb) ;; *) exit 1 ;; esac
exec docker run --rm -i --network host --read-only --cap-drop ALL --log-driver none \
  --security-opt no-new-privileges --tmpfs /tmp:rw,noexec,nosuid,size=64m \
  --tmpfs /var/lib/postgresql:rw,noexec,nosuid,size=16m \
  --tmpfs /var/lib/postgresql/data:rw,noexec,nosuid,size=16m \
  --mount type=bind,source=/var/backups/standard-esign,target=/var/backups/standard-esign \
  --mount type=bind,source=/var/www/standard-esign-releases,target=/var/www/standard-esign-releases,readonly \
  -e PGHOST -e PGPORT -e PGUSER -e PGPASSWORD -e PGDATABASE -e PGSSLMODE \
  -e PGCONNECT_TIMEOUT -e PGOPTIONS --entrypoint "$tool" "$(cat "$base/image-id")" "$@"
EOF
  chmod 700 "$base/bin/pg-client"
  for tool in psql pg_dump pg_restore createdb; do ln -s pg-client "$base/bin/$tool"; done
fi
for tool in psql pg_dump pg_restore createdb; do
  "$base/bin/$tool" --version | grep -q ' 18\.' || { echo 'PostgreSQL 18 client check failed'; exit 1; }
done
cat > "$base/bin/run-release" <<'EOF'
#!/bin/sh
set -eu
PATH=/root/standard-esign-pg18-client-20261216/bin:$PATH
export PATH
exec node "$@"
EOF
chmod 700 "$base/bin/run-release"
touch "$base/ready"
echo 'PostgreSQL 18 client tools ready. No PostgreSQL server was installed or started.'
