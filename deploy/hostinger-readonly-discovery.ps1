$ErrorActionPreference = "Stop"

$sshCommand = Get-Command ssh -ErrorAction Stop
$sshTarget = "root@200.97.178.87"

# The remote script prints topology and metadata only. It never prints environment
# variable values, database rows, backup names, or file contents.
$remoteScript = @'
set +e

section() { printf '\n--- %s ---\n' "$1"; }

section 'HOST'
printf 'hostname='; hostname 2>/dev/null
printf 'os='; . /etc/os-release 2>/dev/null; printf '%s %s\n' "${PRETTY_NAME:-unknown}" "${VERSION_ID:-}"
printf 'uptime='; uptime -p 2>/dev/null
printf 'disk='; df -h / /var /var/www 2>/dev/null | awk 'NR==1 || !seen[$6]++ {print}'

section 'LISTENING PORTS'
ss -ltnp 2>/dev/null | awk 'NR==1 || $4 ~ /:(22|80|443|3030|3032|5432|3306)$/ {print $1, $4, $6}'

section 'ACTIVE SERVICES'
for service in docker nginx apache2 caddy; do
  if command -v systemctl >/dev/null 2>&1; then
    state=$(systemctl is-active "$service" 2>/dev/null || true)
    [ -n "$state" ] && printf '%s=%s\n' "$service" "$state"
  fi
done

section 'DOCKER CONTAINERS AND PERSISTENT MOUNTS'
if command -v docker >/dev/null 2>&1 && docker info >/dev/null 2>&1; then
  docker ps --format 'name={{.Names}} image={{.Image}} ports={{.Ports}} state={{.Status}}'
  for container in $(docker ps -q 2>/dev/null); do
    docker inspect --format '{{.Name}} mounts={{range .Mounts}}{{.Type}}:{{.Source}}=>{{.Destination}};{{end}} env_keys={{range .Config.Env}}{{index (split . "=") 0}} {{end}}' "$container" 2>/dev/null
  done
  docker volume ls --format 'volume={{.Name}}'
  docker compose ls 2>/dev/null
else
  printf 'docker=unavailable-or-not-running\n'
fi

section 'PM2 PROCESSES'
if command -v pm2 >/dev/null 2>&1; then pm2 list --no-color 2>/dev/null; else printf 'pm2=not-installed-for-root\n'; fi

section 'REVERSE-PROXY ROUTES'
if [ -d /etc/nginx ]; then
  grep -R -E '^[[:space:]]*(listen|server_name|root|location|proxy_pass|upstream)[[:space:]\{]' /etc/nginx/sites-enabled /etc/nginx/conf.d 2>/dev/null | head -100
fi
if [ -d /etc/apache2/sites-enabled ]; then
  grep -R -E '^[[:space:]]*(Listen|ServerName|DocumentRoot|ProxyPass)[[:space:]]' /etc/apache2/sites-enabled 2>/dev/null | head -100
fi
if [ -d /etc/caddy ]; then
  grep -R -E 'reverse_proxy|^[^#[:space:]].*\{' /etc/caddy 2>/dev/null | head -80
fi

section 'DEPLOYMENT CONFIG LOCATIONS'
find /var/www /opt /root -maxdepth 5 -type f \
  \( -name docker-compose.yml -o -name compose.yaml -o -name compose.yml \
     -o -name ecosystem.config.js -o -name ecosystem.config.cjs \
     -o -name nginx.conf -o -name Caddyfile \) -print 2>/dev/null | head -100

section 'ENVIRONMENT KEY PRESENCE ONLY'
find /var/www /opt -maxdepth 5 -type f -name '.env*' -print0 2>/dev/null |
  xargs -0 -r awk -F= '/^(DATABASE_URL|DIRECT_URL|STORAGE_DRIVER|STORAGE_DIR|APP_SECRET|GOOGLE_CLIENT_ID|GOOGLE_CLIENT_SECRET|SMTP_HOST|SMTP_USER)=/ {print FILENAME ":" $1 "=[set]"}' 2>/dev/null | head -100

section 'BACKUP FILE METADATA (NAMES OMITTED)'
for directory in /var/backups /backup /root/backups; do
  if [ -d "$directory" ]; then
    printf 'directory=%s\n' "$directory"
    find "$directory" -maxdepth 5 -type f \
      \( -iname '*.dump' -o -iname '*.backup' -o -iname '*.sql' \
         -o -iname '*.sql.gz' -o -iname '*.sql.zst' -o -iname '*.tar.gz' \) \
      -printf '%TY-%Tm-%TdT%TH:%TM %s bytes\n' 2>/dev/null | sort | tail -10
  fi
done

section 'LOCAL APPLICATION HEALTH'
for port in 3030 3032; do
  code=$(curl -sS --max-time 3 -o /dev/null -w '%{http_code}' "http://127.0.0.1:$port/api/health" 2>/dev/null || true)
  printf 'port_%s_health_http=%s\n' "$port" "${code:-unreachable}"
done
'@

$encodedScript = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($remoteScript))
$remoteCommand = "printf '%s' '$encodedScript' | base64 -d | bash"

Write-Host "Connecting read-only to $sshTarget on port 22. SSH host-key checks remain enabled."
Write-Host "The report excludes environment values, database rows, backup filenames, and customer files."
& $sshCommand.Source -T -p 22 -o ConnectTimeout=15 $sshTarget $remoteCommand
if ($LASTEXITCODE -ne 0) {
  throw "SSH discovery failed with exit code $LASTEXITCODE. No remote changes were requested."
}
