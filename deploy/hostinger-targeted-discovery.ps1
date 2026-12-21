[CmdletBinding()]
param(
  [string]$HostAddress = "200.97.178.87",
  [string]$SshUser = "root",
  [int]$SshPort = 22
)

$ErrorActionPreference = "Stop"
$ssh = Get-Command ssh -ErrorAction Stop
$target = "$SshUser@$HostAddress"

# Read-only remote inspection. Secret values, database rows, backup names, and
# non-Standard-eSign services are deliberately excluded from the report.
$remoteScript = @'
set +e
APP=/var/www/standard-esign
section() { printf '\n--- %s ---\n' "$1"; }

section 'STANDARD ESIGN LISTENER ON 3030'
listener=$(ss -ltnp 'sport = :3030' 2>/dev/null | tail -n +2)
if [ -z "$listener" ]; then
  printf 'listener=not-found-or-not-visible\n'
else
  printf '%s\n' "$listener" | while IFS= read -r line; do
    addr=$(printf '%s' "$line" | awk '{print $4}')
    pid=$(printf '%s' "$line" | grep -oE 'pid=[0-9]+' | head -1 | cut -d= -f2)
    pname=unknown
    pexe=unknown
    pcwd=unknown
    if [ -n "$pid" ] && [ -r "/proc/$pid/comm" ]; then
      pname=$(cat "/proc/$pid/comm" 2>/dev/null | tr -cd '[:alnum:]_.-')
      pexe=$(basename "$(readlink "/proc/$pid/exe" 2>/dev/null)" | tr -cd '[:alnum:]_.-')
      cwd=$(readlink "/proc/$pid/cwd" 2>/dev/null)
      case "$cwd" in "$APP"|"$APP"/*) pcwd=standard-esign;; *) pcwd=other-or-unknown;; esac
    fi
    printf 'address=%s pid=%s process=%s executable=%s cwd_scope=%s\n' "$addr" "${pid:-unknown}" "${pname:-unknown}" "${pexe:-unknown}" "$pcwd"
  done
fi

section 'STANDARD ESIGN PROCESS MANAGERS'
pm2_home=${PM2_HOME:-"$HOME/.pm2"}
pm2_pid=$(cat "$pm2_home/pm2.pid" 2>/dev/null || true)
if command -v pm2 >/dev/null 2>&1 && [[ "$pm2_pid" =~ ^[0-9]+$ ]] && kill -0 "$pm2_pid" 2>/dev/null; then
  pm2 jlist 2>/dev/null | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{for(const p of JSON.parse(s)){const e=p.pm2_env||{};const cwd=e.pm_cwd||"",exe=e.pm_exec_path||"";if(cwd.startsWith("/var/www/standard-esign")||exe.startsWith("/var/www/standard-esign"))console.log("pm2_name="+(e.name||"unknown")+" status="+(e.status||"unknown")+" pid="+(p.pid||0)+" cwd_scope=standard-esign")}}catch{console.log("pm2_metadata=unavailable")}})'
else
  printf 'pm2=not-running-or-not-visible-for-this-user\n'
fi
if command -v systemctl >/dev/null 2>&1; then
  systemctl list-units --type=service --all --no-legend 'standard-esign*' 2>/dev/null | awk '{print "systemd_unit=" $1 " state=" $3}'
fi
if command -v supervisorctl >/dev/null 2>&1; then
  supervisorctl status 2>/dev/null | awk 'tolower($1) ~ /standard.?esign/ {print "supervisor_program=" $1 " state=" $2}'
fi

section 'STANDARD ESIGN CONTAINERS ONLY'
if command -v docker >/dev/null 2>&1 && docker info >/dev/null 2>&1; then
  names=$(docker ps -a --format '{{.Names}}' 2>/dev/null | grep -iE 'standard[-_]?esign' || true)
  if [ -z "$names" ]; then printf 'standard_esign_container=not-found\n'; fi
  printf '%s\n' "$names" | while IFS= read -r name; do
    [ -n "$name" ] || continue
    docker inspect --format 'container={{.Name}} image={{.Config.Image}} state={{.State.Status}} ports={{range $p,$v := .NetworkSettings.Ports}}{{$p}} {{end}} mounts={{range .Mounts}}{{.Source}}=>{{.Destination}};{{end}} env_keys={{range .Config.Env}}{{index (split . "=") 0}} {{end}}' "$name" 2>/dev/null
  done
else
  printf 'docker=unavailable-or-not-running\n'
fi

section 'APPLICATION RELEASE METADATA'
if [ -d "$APP" ]; then
  printf 'application_directory=present\n'
  if command -v git >/dev/null 2>&1 && git -C "$APP" rev-parse --is-inside-work-tree >/dev/null 2>&1; then
    printf 'release_commit='; git -C "$APP" rev-parse --short HEAD 2>/dev/null
    printf 'release_branch='; git -C "$APP" branch --show-current 2>/dev/null | tr -cd '[:alnum:]_.-/\n'
  else printf 'release_git_metadata=unavailable\n'; fi
  if [ -r "$APP/package.json" ] && command -v node >/dev/null 2>&1; then
    node -e 'try{const p=require(process.argv[1]);console.log("package_name="+(p.name||"unknown")+" package_version="+(p.version||"unknown"))}catch{console.log("package_metadata=unavailable")}' "$APP/package.json"
  fi
  printf 'deployment_templates='
  for f in "$APP/docker-compose.yml" "$APP/compose.yaml" "$APP/deploy/ecosystem.config.cjs" "$APP/deploy/deploy-vps.sh"; do [ -f "$f" ] && printf '%s ' "${f##*/}"; done
  printf '\n'
else printf 'application_directory=not-found\n'; fi

section 'DATABASE ENGINE AND ADDITIVE AUTH SCHEMA COMPATIBILITY'
if [ -r "$APP/.env" ] && command -v node >/dev/null 2>&1; then
  node - "$APP/.env" <<'NODE'
const fs=require('fs'),{spawnSync}=require('child_process'),{URL}=require('url');
const text=fs.readFileSync(process.argv[2],'utf8'); const values={};
for(const line of text.split(/\r?\n/)){const m=line.match(/^\s*(?:export\s+)?(DATABASE_URL|DIRECT_URL|STORAGE_DRIVER|STORAGE_DIR)\s*=\s*(.*)\s*$/);if(m){let v=m[2].trim();if((v.startsWith('"')&&v.endsWith('"'))||(v.startsWith("'")&&v.endsWith("'")))v=v.slice(1,-1);values[m[1]]=v}}
const raw=values.DIRECT_URL||values.DATABASE_URL||'';let u;try{if(raw)u=new URL(raw)}catch{}
const scheme=u?.protocol||'';
const engine=/^postgres(ql)?:$/.test(scheme)?'postgresql':scheme==='file:'?'sqlite':scheme==='mysql:'?'mysql':'unknown';
console.log('database_engine='+engine);
if(values.STORAGE_DRIVER)console.log('storage_driver='+values.STORAGE_DRIVER.replace(/[^a-zA-Z0-9_.-]/g,''));
if(values.STORAGE_DIR)console.log('storage_directory='+values.STORAGE_DIR.replace(/[\r\n]/g,''));
if(engine==='postgresql'&&u){
  const env={...process.env,PGHOST:decodeURIComponent(u.hostname),PGUSER:decodeURIComponent(u.username),PGPASSWORD:decodeURIComponent(u.password),PGDATABASE:decodeURIComponent(u.pathname.replace(/^\//,'')),PGPORT:u.port||'5432',PGSSLMODE:new URLSearchParams(u.search).get('sslmode')||'prefer'};
  const q=`SELECT to_regclass('public."User"') IS NOT NULL,
    EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='User' AND column_name='sessionVersion'),
    EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='User' AND column_name='googleSubject'),
    EXISTS(SELECT 1 FROM pg_indexes WHERE schemaname='public' AND indexname='User_googleSubject_key'),
    to_regclass('public."PasswordResetChallenge"') IS NOT NULL,
    EXISTS(SELECT 1 FROM pg_indexes WHERE schemaname='public' AND indexname='PasswordResetChallenge_email_createdAt_idx'),
    EXISTS(SELECT 1 FROM pg_indexes WHERE schemaname='public' AND indexname='PasswordResetChallenge_expiresAt_idx')`;
  const r=spawnSync('psql',['-X','-q','-t','-A','-F','|','-v','ON_ERROR_STOP=1','-c',q],{env,encoding:'utf8',timeout:15000});
  if(r.status!==0){console.log('database_connection_or_schema_check=unavailable (no command output retained)');process.exit(0)}
  const b=(r.stdout.trim().split('|')); const yes=(i)=>b[i]==='t'?'yes':b[i]==='f'?'no':'unknown';
  console.log('database_connection=ok');console.log('User_table='+yes(0));console.log('sessionVersion_column='+yes(1));console.log('googleSubject_column='+yes(2));console.log('googleSubject_unique_index='+yes(3));console.log('PasswordResetChallenge_table='+yes(4));console.log('PasswordResetChallenge_email_index='+yes(5));console.log('PasswordResetChallenge_expiry_index='+yes(6));
  if(b[2]==='t'){
    const d=spawnSync('psql',['-X','-q','-t','-A','-v','ON_ERROR_STOP=1','-c','SELECT EXISTS(SELECT 1 FROM "User" WHERE "googleSubject" IS NOT NULL GROUP BY "googleSubject" HAVING count(*)>1)'],{env,encoding:'utf8',timeout:15000});
    console.log('googleSubject_duplicate_values='+ (d.status===0?(d.stdout.trim()==='t'?'present':'none'):'check-unavailable'));
  } else console.log('googleSubject_duplicate_values=not-applicable');
}else if(engine==='sqlite'){
  console.log('database_connection=not-attempted');console.log('migration_compatibility=requires read-only sqlite metadata check on the owner host');
}else console.log('database_connection=not-attempted; schema_check=unsupported_engine_or_missing_url');
NODE
else
  printf 'database_config=unavailable\n'
fi

section 'PERSISTENT STORAGE AND BACKUP STATUS'
for d in "$APP/storage" "$APP/uploads" /var/lib/standard-esign /var/backups/standard-esign /var/backups/standard_esign "$APP/backups"; do
  if [ -d "$d" ]; then printf 'storage_or_backup_directory=%s\n' "$d"; df -P "$d" 2>/dev/null | awk 'NR==2 {print "filesystem=" $1 " mount=" $6 " available_kb=" $4}'; fi
done
for root in /var/backups/standard-esign /var/backups/standard_esign "$APP/backups" "$APP/storage/backups"; do
  [ -d "$root" ] || continue
  BACKUP_DIR="$root" find "$root" -maxdepth 4 -type f \( -iname '*.dump' -o -iname '*.backup' -o -iname '*.sql.gz' -o -iname '*.sql.zst' -o -iname '*.sqlite' -o -iname '*.tar.gz' \) -printf '%T@ %s %f\n' 2>/dev/null |
    BACKUP_DIR="$root" awk 'BEGIN{n=0;latest=0;size=0;ext="none"} {n++; if($1>latest){latest=$1;size=$2;name=$3}} END {if(n){cmd="date -u -d @" latest " +%Y-%m-%dT%H:%M:%SZ";cmd|getline stamp;close(cmd);split(name,a,".");ext=a[length(a)];printf "backup_directory=%s files=%d newest_utc=%s newest_size_bytes=%s newest_type=%s backup_restore_test=not-verified\\n",ENVIRON["BACKUP_DIR"],n,stamp,size,ext}else printf "backup_directory=%s matching_files=0\\n",ENVIRON["BACKUP_DIR"]}'
done
printf 'backup_search_scope=Standard-eSign-specific directories only; no backup file names emitted\n'

section 'REQUIRED RELEASE METHOD'
printf 'candidate=build in a timestamped release directory; use isolated copied test data and an unused loopback-only port\n'
printf 'cutover=verify candidate and backup restore first; apply reviewed additive migration only after compatibility check; switch Standard-eSign proxy/process only; retain previous release for rollback\n'
printf 'current_repository_deploy_script=operates in the live app directory and restarts its process; do not use it as an isolated candidate\n'
printf 'production_changes=not-performed\n'
'@

$encoded = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($remoteScript))
$remoteCommand = "printf '%s' '$encoded' | base64 -d | bash"

Write-Host "Read-only Standard eSign discovery: $target port $SshPort"
Write-Host "The report excludes credentials, database rows, backup file names, and unrelated applications."
Write-Host "SSH will prompt for the password in this PowerShell window. The password is not saved or echoed by this script."
Write-Host "SSH host-key verification remains enabled. Confirm the fingerprint through Hostinger before accepting an unknown host key."
& $ssh.Source -T -p $SshPort `
  -o ConnectTimeout=15 `
  -o BatchMode=no `
  -o PubkeyAuthentication=no `
  -o PreferredAuthentications=password `
  -o NumberOfPasswordPrompts=1 `
  $target $remoteCommand
if ($LASTEXITCODE -ne 0) { throw "SSH discovery failed (exit $LASTEXITCODE); no remote changes were requested." }
