// Owner-operated Standard eSign release tool. Run on the VPS as root.
// Secrets stay in private files or process environments. Command output is deliberately limited.
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { spawnSync } = require("node:child_process");
const APP = "/var/www/standard-esign";
const BACKUPS = "/var/backups/standard-esign";
const RELEASES = "/var/www/standard-esign-releases";
const NGINX = "/etc/nginx/sites-enabled/standardesignature.com";
const args = process.argv.slice(2);
const mode = args[0];
const option = (name) => { const i = args.indexOf(name); return i < 0 ? "" : args[i + 1] || ""; };
const flag = (name) => args.includes(name);
const requireFlag = (name) => { if (!flag(name)) throw new Error("Missing " + name); };
const stamp = () => new Date().toISOString().replace(/[-:.]/g, "").replace("Z", "Z");
const privateWrite = (file, value) => fs.writeFileSync(file, value, { mode: 0o600, flag: "wx" });
const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const writeJson = (file, value) => privateWrite(file, JSON.stringify(value, null, 2) + "\n");
const baseEnv = () => ({ PATH: process.env.PATH, HOME: process.env.HOME, LANG: "C.UTF-8" });
const say = (message) => console.log(message);
function failureCategory(text = "") {
  const categories = [
    ["disk_full", /ENOSPC|no space left on device/i],
    ["database_privilege", /permission denied for (?:database|schema|table)|must be superuser|insufficient privilege/i],
    ["permission", /EACCES|permission denied|operation not permitted/i],
    ["database_auth", /password authentication failed|authentication failed/i],
    ["database_version", /server version mismatch|server version.*pg_dump version/i],
    ["database_connection", /connection refused|could not connect|connection timed out|ENOTFOUND/i],
    ["prisma", /Prisma|P[123][0-9]{3}/],
    ["dependencies", /npm ERR!|npm error|ERESOLVE|EUSAGE|EAI_AGAIN/i],
    ["typescript", /error TS[0-9]{4}/],
    ["archive", /unexpected end of file|not in gzip format|tar:.*error/i],
    ["container", /cannot connect to the docker daemon|error response from daemon/i]
  ];
  return categories.filter(([, pattern]) => pattern.test(text)).map(([name]) => name).join(",") || "unclassified";
}
function command(label, executable, argv, options = {}) {
  const result = spawnSync(executable, argv, { env: baseEnv(), encoding: "utf8", maxBuffer: 8 * 1024 * 1024, ...options });
  if (result.status !== 0) {
    const status = Number.isInteger(result.status) ? result.status : "unavailable";
    const category = failureCategory(result.stderr || result.error?.code || "");
    throw new Error(label + " failed; exit=" + status + "; category=" + category + ".");
  }
  return result.stdout || "";
}
function safeDir(parent, supplied) {
  const resolved = fs.realpathSync(supplied);
  if (!resolved.startsWith(parent + "/") || !fs.statSync(resolved).isDirectory()) throw new Error("Invalid directory scope");
  return resolved;
}
function liveConfig() {
  const ss = command("Listener inspection", "ss", ["-ltnp", "sport = :3030"]);
  const pid = ss.match(/pid=(\d+)/)?.[1];
  if (!pid || fs.realpathSync("/proc/" + pid + "/cwd") !== APP) throw new Error("Expected Standard eSign listener not found");
  const allowed = /^(DATABASE_URL|DIRECT_URL|APP_SECRET|NEXT_PUBLIC_APP_URL|STORAGE_DRIVER|STORAGE_DIR|GOOGLE_CLIENT_ID|GOOGLE_CLIENT_SECRET|SMTP_HOST|SMTP_PORT|SMTP_USER|SMTP_PASS|SMTP_FROM|R2_.*|RAZORPAY_.*|WHATSAPP_.*|MSG91_.*|GOOGLE_MAPS_API_KEY|CRON_SECRET|ENABLE_DEMO_BILLING)$/;
  for (const key of Object.keys(process.env)) if (allowed.test(key)) delete process.env[key];
  const live = {};
  for (const item of fs.readFileSync("/proc/" + pid + "/environ", "utf8").split("\0")) {
    const i = item.indexOf("=");
    if (i > 0 && allowed.test(item.slice(0, i))) live[item.slice(0, i)] = item.slice(i + 1);
  }
  Object.assign(process.env, live, { NODE_ENV: "production" });
  const nextEnv = require(require.resolve("@next/env", { paths: [APP] }));
  nextEnv.loadEnvConfig(APP, false, { info() {}, warn() {}, error() {} });
  for (const key of Object.keys(process.env)) if (allowed.test(key)) live[key] = process.env[key];
  const direct = live.DIRECT_URL || live.DATABASE_URL;
  const url = new URL(direct);
  if (!["postgres:", "postgresql:"].includes(url.protocol)) throw new Error("PostgreSQL configuration required");
  const runtime = new URL(live.DATABASE_URL);
  if (!["postgres:", "postgresql:"].includes(runtime.protocol) || runtime.pathname !== url.pathname ||
      (runtime.searchParams.get("schema") || "public") !== (url.searchParams.get("schema") || "public"))
    throw new Error("Runtime and direct database scopes differ");
  const schema = url.searchParams.get("schema") || "public";
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(schema)) throw new Error("Unsupported schema identifier");
  if (path.resolve(APP, live.STORAGE_DIR || "./storage") !== APP + "/storage" ||
      (live.STORAGE_DRIVER || "local").toLowerCase() !== "local") throw new Error("Unexpected storage configuration");
  return { live: Object.fromEntries(Object.entries(live).sort(([a], [b]) => a.localeCompare(b))), url, schema };
}
function pgEnv(url, schema) {
  return { ...baseEnv(), PGHOST: url.hostname, PGPORT: url.port || "5432",
    PGUSER: decodeURIComponent(url.username), PGPASSWORD: decodeURIComponent(url.password),
    PGDATABASE: decodeURIComponent(url.pathname.slice(1)), PGSSLMODE: url.searchParams.get("sslmode") || "prefer",
    PGCONNECT_TIMEOUT: "10", PGOPTIONS: "-c search_path=" + schema };
}
function hash(file) { return command("Checksum", "sha256sum", [file]).split(/\s+/)[0]; }
function replaceConfig(file, value) {
  const stat = fs.statSync(file);
  const temp = file + ".standard-esign-" + crypto.randomBytes(8).toString("hex");
  fs.writeFileSync(temp, value, { mode: stat.mode & 0o777, flag: "wx" });
  fs.chownSync(temp, stat.uid, stat.gid);
  fs.chmodSync(temp, stat.mode & 0o777);
  fs.renameSync(temp, file);
}
function migrate(label, release, env) {
  command(label, "psql", ["-X", "-w", "--single-transaction", "-v", "ON_ERROR_STOP=1",
    "-c", "SET LOCAL lock_timeout = '5s'; SET LOCAL statement_timeout = '60s';",
    "-f", release + "/deploy/migrations/postgresql/20261215_auth_security.sql"], { env });
}
function mkdirPrivate(dir) { fs.mkdirSync(dir, { recursive: true, mode: 0o700 }); }
function checkRoot() { if (process.getuid?.() !== 0) throw new Error("Run as root in the authorized VPS session"); }
function runLogged(label, exe, argv, env, cwd, logDir) {
  const fd = fs.openSync(path.join(logDir, label + ".log"), "a", 0o600);
  try { command(label, exe, argv, { env, cwd, stdio: ["ignore", fd, fd] }); }
  catch (error) {
    const file = path.join(logDir, label + ".log");
    const reader = fs.openSync(file, "r");
    try {
      const size = fs.fstatSync(reader).size, buffer = Buffer.alloc(Math.min(size, 1024 * 1024));
      fs.readSync(reader, buffer, 0, buffer.length, Math.max(0, size - buffer.length));
      throw new Error(error.message + " log_category=" + failureCategory(buffer.toString("utf8")) + ".");
    } finally { fs.closeSync(reader); }
  } finally { fs.closeSync(fd); }
}
function verifySource(dir, prepared = false) {
  const manifest = readJson(path.join(dir, "source-manifest.json"));
  for (const item of manifest.files) {
    if (prepared && ["prisma/schema.prisma", "tsconfig.json"].includes(item.path)) continue;
    const full = path.resolve(dir, item.path);
    if (!full.startsWith(dir + "/") || !fs.lstatSync(full).isFile() || hash(full) !== item.sha256)
      throw new Error("Source manifest verification failed");
  }
  if (prepared && hash(dir + "/prisma/schema.prisma") !== hash(dir + "/prisma/schema.postgresql.prisma"))
    throw new Error("Prepared PostgreSQL schema changed");
}
function readHidden(prompt) {
  if (!process.stdin.isTTY || !process.stdin.setRawMode) throw new Error("Interactive SSH terminal required");
  process.stderr.write(prompt);
  return new Promise((resolve, reject) => {
    let value = "";
    process.stdin.setRawMode(true);
    process.stdin.resume();
    const finish = () => { process.stdin.off("data", onData); process.stdin.setRawMode(false); process.stdin.pause(); process.stderr.write("\n"); };
    const onData = (chunk) => {
      for (const char of chunk.toString("utf8")) {
        if (char === "\u0003" || char === "\u0004") { finish(); reject(new Error("Cancelled")); return; }
        if (char === "\r" || char === "\n") { finish(); resolve(value); return; }
        if (char === "\u007f" || char === "\b") value = value.slice(0, -1);
        else if (char >= " ") value += char;
      }
    };
    process.stdin.on("data", onData);
  });
}
async function main() {
  checkRoot();
  process.umask(0o077);
  if (mode === "backup") {
    requireFlag("--confirm-dedicated-database");
    const { live, url, schema } = liveConfig();
    for (const tool of ["pg_dump", "pg_restore", "tar", "sha256sum"]) command("Tool availability", "sh", ["-c", 'command -v "$1" >/dev/null', "sh", tool]);
    if (command("Storage link check", "find", [APP + "/storage", "-type", "l", "-print", "-quit"]).trim())
      throw new Error("Storage contains symbolic links. Review their backup requirements first.");
    const dir = BACKUPS + "/" + stamp();
    mkdirPrivate(BACKUPS);
    fs.mkdirSync(dir, { mode: 0o700 });
    privateWrite(dir + "/production-config.json", JSON.stringify(live));
    const nginxFile = fs.realpathSync(NGINX);
    privateWrite(dir + "/nginx.conf", fs.readFileSync(nginxFile));
    for (const name of [".env", ".env.local", ".env.production", ".env.production.local"])
      if (fs.existsSync(APP + "/" + name)) privateWrite(dir + "/" + name, fs.readFileSync(APP + "/" + name));
    command("Database backup", "pg_dump", ["--format=custom", "--no-owner", "--no-acl", "--file=" + dir + "/database.dump"], { env: pgEnv(url, schema) });
    command("Database archive check", "pg_restore", ["--list", dir + "/database.dump"], { stdio: "ignore" });
    command("Storage backup", "tar", ["-czf", dir + "/storage.tar.gz", "-C", APP + "/storage", "."]);
    command("Application backup", "tar", ["-czf", dir + "/application.tar.gz", "--exclude=./storage", "--exclude=./node_modules", "--exclude=./.git", "--exclude=./.env*", "--exclude=./.next/cache", "-C", APP, "."]);
    const hashes = {};
    const saved = ["database.dump", "storage.tar.gz", "application.tar.gz", "production-config.json", "nginx.conf",
      ...[".env", ".env.local", ".env.production", ".env.production.local"].filter((name) => fs.existsSync(dir + "/" + name))];
    for (const name of saved) hashes[name] = hash(dir + "/" + name);
    writeJson(dir + "/backup-manifest.json", { createdAt: new Date().toISOString(), hashes, schema });
    say("Backup completed at " + dir);
    say("Archive listing and checksums passed. Isolated restore is still required.");
    return;
  }
  if (mode === "stop-stage") {
    requireFlag("--stop-owned-stage");
    const listener = command("Stage port ownership lookup", "ss", ["-H", "-ltnp", "sport = :3038"]);
    const pids = [...listener.matchAll(/pid=(\d+)/g)].map((match) => Number(match[1]));
    const listing = command("Stage process lookup", "pm2", ["jlist"]);
    let apps;
    try { apps = JSON.parse(listing); } catch { throw new Error("Stage process list unavailable"); }
    const stages = apps.filter((app) => /^standard-esign-stage-\d{8}t\d{9}z$/.test(app.name || "") &&
      String(app.pm2_env?.pm_cwd || "").startsWith(RELEASES + "/"));
    const owners = stages.filter((app) => pids.includes(Number(app.pid)));
    if (owners.length === 1) {
      const { name, pm2_env: env } = owners[0];
      const id = name.slice("standard-esign-stage-".length);
      if (path.resolve(env?.pm_cwd || "") !== path.resolve(RELEASES + "/" + id))
        throw new Error("Stage process directory did not match its managed name");
      command("Stop verified isolated stage", "pm2", ["stop", name]);
      const remaining = command("Stage port release check", "ss", ["-H", "-ltn", "sport = :3038"]);
      if (remaining.trim()) throw new Error("Port 3038 remains occupied after stopping the isolated stage");
      say("Stopped only the verified Standard eSignature staging process " + id + ". It can be restarted with PM2 if needed.");
    } else if (!listener.trim()) say("Port 3038 is already free; no running stage process needed to be stopped.");
    else throw new Error("Port 3038 is occupied but not uniquely owned by a managed Standard eSignature stage");
    return;
  }
  const backup = safeDir(BACKUPS, option("--backup"));
  if (mode === "repair-stage") {
    requireFlag("--repair-verified-stage");
    const state = readJson(backup + "/stage-state.json");
    if (!/^\d{8}t\d{9}z$/.test(state.id || "") || state.name !== "standard-esign-stage-" + state.id ||
        state.database !== "standard_esign_stage_" + state.id || !fs.existsSync(backup + "/stage-verified.json") ||
        readJson(backup + "/stage-verified.json").id !== state.id)
      throw new Error("Verified staging state is incomplete");
    const release = safeDir(RELEASES, state.release);
    if (path.resolve(release) !== path.resolve(RELEASES + "/" + state.id) ||
        !fs.existsSync(release + "/.next/BUILD_ID") || !fs.existsSync(release + "/source-manifest.json"))
      throw new Error("Verified staging release is unavailable");
    const storage = fs.realpathSync(state.storage);
    if (!storage.startsWith(backup + "/stage-storage-" + state.id)) throw new Error("Verified staging storage is out of scope");
    const { live, url, schema } = liveConfig();
    const manifest = readJson(backup + "/backup-manifest.json");
    if (hash(backup + "/production-config.json") !== manifest.hashes["production-config.json"] ||
        JSON.stringify(readJson(backup + "/production-config.json")) !== JSON.stringify(live))
      throw new Error("Production configuration changed since backup");
    const listener = command("Stage port inspection", "ss", ["-H", "-ltnp", "sport = :3038"]);
    if (listener.trim()) {
      const pids = [...listener.matchAll(/pid=(\d+)/g)].map((match) => Number(match[1]));
      const apps = JSON.parse(command("Stage process inspection", "pm2", ["jlist"]));
      const owner = apps.filter((app) => /^standard-esign-stage-\d{8}t\d{9}z$/.test(app.name || "") &&
        pids.includes(Number(app.pid)) && String(app.pm2_env?.pm_cwd || "").startsWith(RELEASES + "/"));
      if (owner.length !== 1) throw new Error("Port 3038 is not uniquely owned by a managed Standard eSignature stage");
      command("Stop prior isolated stage", "pm2", ["stop", owner[0].name]);
      if (command("Stage port release check", "ss", ["-H", "-ltn", "sport = :3038"]).trim())
        throw new Error("Port 3038 remains occupied");
    }
    const apps = JSON.parse(command("Stage process lookup", "pm2", ["jlist"]));
    const prior = apps.filter((app) => app.name === state.name);
    if (prior.length > 1 || (prior.length === 1 && path.resolve(prior[0].pm2_env?.pm_cwd || "") !== path.resolve(release)))
      throw new Error("Existing stage process name is not uniquely scoped to the verified release");
    if (prior.length === 1) command("Remove stale stage process entry", "pm2", ["delete", state.name]);
    const stageUrl = new URL(url);
    stageUrl.pathname = "/" + state.database;
    const env = { ...baseEnv(), NODE_ENV: "production", DATABASE_URL: stageUrl.toString(), DIRECT_URL: stageUrl.toString(),
      APP_SECRET: crypto.randomBytes(48).toString("hex"), NEXT_PUBLIC_APP_URL: "https://standardesignature.com",
      STORAGE_DRIVER: "local", STORAGE_DIR: storage, GOOGLE_CLIENT_ID: "", GOOGLE_CLIENT_SECRET: "",
      SMTP_HOST: "", SMTP_USER: "", SMTP_PASS: "", SMTP_FROM: "", R2_ACCOUNT_ID: "", R2_ACCESS_KEY_ID: "",
      R2_SECRET_ACCESS_KEY: "", RAZORPAY_KEY_ID: "", RAZORPAY_KEY_SECRET: "", WHATSAPP_API_TOKEN: "",
      WHATSAPP_CLOUD_API_TOKEN: "", MSG91_AUTH_KEY: "", ENABLE_DEMO_BILLING: "false" };
    command("Restart verified stage process", "pm2", ["start", release + "/node_modules/next/dist/bin/next", "--name", state.name,
      "--cwd", release, "--output", backup + "/stage-output.log", "--error", backup + "/stage-error.log",
      "--", "start", "--hostname", "127.0.0.1", "--port", "3038"], { env });
    const health = ` (async()=>{let ready=false;for(let i=0;i<30;i++){try{const r=await fetch("http://127.0.0.1:3038/api/health");if(r.ok){ready=true;break}}catch{}await new Promise(r=>setTimeout(r,1000))}if(!ready)throw Error();for(const p of ["/","/login","/signup"]){if(!(await fetch("http://127.0.0.1:3038"+p)).ok)throw Error()}})().catch(()=>{process.exitCode=1})`;
    command("Verified stage health", "node", ["-e", health], { env, cwd: release });
    say("Verified stage preview is running at http://127.0.0.1:3038");
    return;
  }
  const manifest = readJson(backup + "/backup-manifest.json");
  const requiredBackups = ["database.dump", "storage.tar.gz", "application.tar.gz", "production-config.json", "nginx.conf"];
  if (requiredBackups.some((name) => !manifest.hashes[name])) throw new Error("Incomplete backup manifest");
  for (const [name, digest] of Object.entries(manifest.hashes)) {
    if (![...requiredBackups, ".env", ".env.local", ".env.production", ".env.production.local"].includes(name) ||
        hash(backup + "/" + name) !== digest) throw new Error("Backup checksum mismatch");
  }
  if (mode === "rotate-admin") {
    requireFlag("--approve-admin-rotation");
    requireFlag("--confirm-session-version-enforced");
    requireFlag("--confirm-alternate-admin-access");
    const { url, schema } = liveConfig();
    const pg = pgEnv(url, schema);
    const column = command("Session schema check", "psql", ["-X", "-q", "-t", "-A", "-w", "-v", "ON_ERROR_STOP=1", "-c",
      `SELECT EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema='${schema}' AND table_name='User' AND column_name='sessionVersion' AND data_type='integer')`], { env: pg });
    if (column.trim() !== "t") throw new Error("Session version column unavailable. Use the deployed application's supported recovery procedure.");
    const email = await readHidden("Administrator email (hidden) ");
    if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+$/.test(email)) throw new Error("Invalid administrator email");
    const password = await readHidden("New password (hidden) ");
    const repeat = await readHidden("Confirm new password (hidden) ");
    if (password !== repeat || Buffer.byteLength(password) < 16 || Buffer.byteLength(password) > 72)
      throw new Error("Passwords must match and contain 16 to 72 bytes");
    const bcrypt = require(require.resolve("bcryptjs", { paths: [APP] }));
    const hashValue = await bcrypt.hash(password, 12);
    const sql = `UPDATE "User" SET "passwordHash"='${hashValue}', "sessionVersion"="sessionVersion"+1
      WHERE email='${email}' AND role IN ('ADMIN','SUPER_ADMIN')
      AND (SELECT count(*) FROM "User" WHERE email='${email}' AND role IN ('ADMIN','SUPER_ADMIN'))=1 RETURNING 1;\n`;
    const result = command("Targeted administrator rotation", "psql", ["-X", "-q", "-t", "-A", "-w", "-v", "ON_ERROR_STOP=1"], { env: pg, input: sql });
    if (result.trim() !== "1") throw new Error("No unique administrator was updated. Review the target.");
    say("Administrator password rotated and session version incremented. Verify old sessions and secure access.");
    return;
  }
  if (mode === "prepare") {
    requireFlag("--approve-isolated-staging");
    for (const tool of ["npm", "npx", "pm2", "psql", "createdb", "pg_restore", "tar", "curl"])
      command("Tool availability", "sh", ["-c", 'command -v "$1" >/dev/null', "sh", tool]);
    const archive = path.resolve(option("--archive"));
    const expected = option("--sha256");
    if (!/^[a-f0-9]{64}$/.test(expected) || hash(archive) !== expected) throw new Error("Source archive checksum mismatch");
    const listing = command("Archive listing", "tar", ["-tzf", archive]).split("\n").filter(Boolean);
    if (listing.some((p) => p.startsWith("/") || p.split("/").includes(".."))) throw new Error("Unsafe archive paths");
    const verbose = command("Archive type check", "tar", ["-tvzf", archive]).split("\n").filter(Boolean);
    if (verbose.some((line) => !["-", "d"].includes(line[0]))) throw new Error("Archive contains links or special files");
    const { live, url, schema } = liveConfig();
    if (hash(backup + "/production-config.json") !== manifest.hashes["production-config.json"] ||
        JSON.stringify(readJson(backup + "/production-config.json")) !== JSON.stringify(live)) throw new Error("Production configuration changed since backup");
    command("Stage port check", "sh", ["-c", 'test -z "$(ss -H -ltn sport = :3038)"']);
    const id = stamp().toLowerCase();
    const release = RELEASES + "/" + id;
    const database = "standard_esign_stage_" + id.replace(/[^a-z0-9]/g, "");
    mkdirPrivate(RELEASES);
    fs.mkdirSync(release, { mode: 0o700 });
    command("Source extraction", "tar", ["-xzf", archive, "--no-same-owner", "--no-same-permissions", "-C", release]);
    verifySource(release);
    const pg = pgEnv(url, schema);
    command("Staging database creation", "createdb", ["--template=template0", database], { env: { ...pg, PGDATABASE: "postgres" } });
    command("Isolated database restore", "pg_restore", ["--exit-on-error", "--no-owner", "--no-acl", "--dbname=" + database, backup + "/database.dump"], { env: pg });
    const storage = backup + "/stage-storage-" + id;
    fs.mkdirSync(storage, { mode: 0o700 });
    command("Isolated storage restore", "tar", ["-xzf", backup + "/storage.tar.gz", "--same-owner", "--same-permissions", "-C", storage]);
    command("Restored storage comparison", "tar", ["-dzf", backup + "/storage.tar.gz", "-C", storage]);
    const stageUrl = new URL(url);
    stageUrl.pathname = "/" + database;
    const env = { ...baseEnv(), NODE_ENV: "production", DATABASE_URL: stageUrl.toString(), DIRECT_URL: stageUrl.toString(),
      APP_SECRET: crypto.randomBytes(48).toString("hex"), NEXT_PUBLIC_APP_URL: "https://standardesignature.com",
      STORAGE_DRIVER: "local", STORAGE_DIR: storage, GOOGLE_CLIENT_ID: "", GOOGLE_CLIENT_SECRET: "",
      SMTP_HOST: "", SMTP_USER: "", SMTP_PASS: "", SMTP_FROM: "", R2_ACCOUNT_ID: "", R2_ACCESS_KEY_ID: "",
      R2_SECRET_ACCESS_KEY: "", RAZORPAY_KEY_ID: "", RAZORPAY_KEY_SECRET: "", WHATSAPP_API_TOKEN: "",
      WHATSAPP_CLOUD_API_TOKEN: "", MSG91_AUTH_KEY: "", ENABLE_DEMO_BILLING: "false" };
    const stagePg = { ...pg, PGDATABASE: database };
    migrate("Staging auth migration", release, stagePg);
    fs.copyFileSync(release + "/prisma/schema.postgresql.prisma", release + "/prisma/schema.prisma");
    runLogged("npm-ci", "npm", ["ci", "--include=dev"], env, release, backup);
    runLogged("prisma-generate", "npx", ["--no-install", "prisma", "generate", "--schema=prisma/schema.prisma"], env, release, backup);
    runLogged("prisma-db-push", "npx", ["--no-install", "prisma", "db", "push", "--schema=prisma/schema.prisma", "--skip-generate"], env, release, backup);
    runLogged("build", "npm", ["run", "build"], env, release, backup);
    const modelCheck = `const {PrismaClient}=require("@prisma/client");const db=new PrismaClient({log:[]});
      (async()=>{for(const model of ["user","organization","membership","signatureRequest","signer","template","creditTransaction","passwordResetChallenge"]) {
        try { if (!db[model]) throw Error("model unavailable"); await db[model].findFirst(); }
        catch (err) { console.error("MODEL_CHECK_FAIL", model, err && err.code || "", String(err && err.message || err).split("\\n").slice(-3).join(" ")); throw err; }
      }})().then(()=>db.$disconnect()).catch(async()=>{await db.$disconnect().catch(()=>{});process.exitCode=1});`;
    runLogged("schema-check", "node", ["-e", modelCheck], env, release, backup);
    const storageCheck = `const {PrismaClient}=require("@prisma/client"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
      const db=new PrismaClient({log:[]}),root=path.resolve(process.env.STORAGE_DIR);
      function verify(relative, expected) {
        if(!relative)return;
        const file=path.resolve(root,relative);
        if(!file.startsWith(root+path.sep)||!fs.statSync(file).isFile())throw Error();
        if(/^[a-f0-9]{64}$/i.test(expected||"")&&crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex")!==expected.toLowerCase())throw Error();
      }
      (async()=>{
        for(const model of ["template","signatureRequest"]){
          let cursor;
          for(;;){
            const select=model==="template"?{id:true,pdfPath:true,originalHash:true}:
              {id:true,originalPdfPath:true,signedPdfPath:true,originalHash:true,signedHash:true};
            const rows=await db[model].findMany({select,orderBy:{id:"asc"},take:200,...(cursor?{cursor:{id:cursor},skip:1}:{})});
            for(const row of rows){
              if(model==="template")verify(row.pdfPath,row.originalHash);
              else {verify(row.originalPdfPath,row.originalHash);verify(row.signedPdfPath,row.signedHash);}
            }
            if(rows.length<200)break;
            cursor=rows[rows.length-1].id;
          }
        }
      })().then(()=>db.$disconnect()).catch(async()=>{await db.$disconnect().catch(()=>{});process.exitCode=1});`;
    command("Restored document references and hashes", "node", ["-e", storageCheck], { env, cwd: release });
    const scrub = `const {PrismaClient}=require("@prisma/client"),bcrypt=require("bcryptjs"),crypto=require("node:crypto");
      const db=new PrismaClient({log:[]}); (async()=>{
        if(!new URL(process.env.DATABASE_URL).pathname.startsWith("/standard_esign_stage_"))throw Error();
        const hash=await bcrypt.hash(crypto.randomBytes(48).toString("hex"),12);
        await db.user.updateMany({data:{passwordHash:hash,googleSubject:null,sessionVersion:{increment:1}}});
        const integration={smtpHost:"",smtpUser:"",smtpPass:"",smtpFrom:"",whatsappWebhookUrl:"",smsWebhookUrl:"",
          fast2smsApiKey:"",whatsappApiToken:"",msg91AuthKey:""};
        await db.organization.updateMany({data:{...integration,customDatabaseUrl:"",customStorageBucket:"",isEnterpriseDedicated:false,publicBaseUrl:""}});
        await db.companySettings.updateMany({data:integration});
      })().then(()=>db.$disconnect()).catch(async()=>{await db.$disconnect().catch(()=>{});process.exitCode=1});`;
    command("Isolated credential and integration scrub", "node", ["-e", scrub], { env, cwd: release });
    const name = "standard-esign-stage-" + id;
    writeJson(backup + "/stage-state.json", { release, database, storage, name, id, port: 3038, archiveSha256: expected });
    command("Stage process start", "pm2", ["start", release + "/node_modules/next/dist/bin/next", "--name", name, "--cwd", release,
      "--output", backup + "/stage-output.log", "--error", backup + "/stage-error.log",
      "--", "start", "--hostname", "127.0.0.1", "--port", "3038"], { env });
    command("Stage customer journey", "node", ["-e", `(async()=>{
      const base="http://127.0.0.1:3038"; let ready=false;
      for(let i=0;i<30;i++){try{const r=await fetch(base+"/api/health");if(r.ok){ready=true;break}}catch{} await new Promise(r=>setTimeout(r,1000))}
      if(!ready) throw Error();
      for(const route of ["/","/login","/signup"]){const r=await fetch(base+route);if(!r.ok)throw Error()}
      const email="release-"+Date.now()+"@example.test", password=require("node:crypto").randomBytes(24).toString("hex");
      const post=(route,body)=>fetch(base+route,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});
      const signup=await post("/api/auth/signup",{accountType:"BUSINESS",name:"Release Test",companyName:"Release Test",email,password});
      if(signup.status!==201)throw Error();
      const login=await post("/api/auth/login",{email,password});if(!login.ok)throw Error();
      const cookie=login.headers.get("set-cookie")?.split(";")[0];if(!cookie)throw Error();
      const dashboard=await fetch(base+"/dashboard",{headers:{cookie},redirect:"manual"});if(dashboard.status!==200)throw Error();
      const form=new FormData();form.set("name","Release synthetic template");form.set("sampleKind","quotation");
      const templateResponse=await fetch(base+"/api/templates",{method:"POST",headers:{cookie},body:form});
      if(templateResponse.status!==201)throw Error();
      const {template}=await templateResponse.json();
      const request=await fetch(base+"/api/requests",{method:"POST",headers:{cookie,"content-type":"application/json"},
        body:JSON.stringify({templateId:template.id,title:"Release synthetic agreement",channels:["NONE"],
        requireSelfie:false,requireGps:false,signers:[{role:"Client",name:"Synthetic Signer",email:"signer@example.test"}]})});
      if(request.status!==201)throw Error();
      const created=await request.json(),token=created.request.signers[0].token;
      const signature="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/aX8AAAAASUVORK5CYII=";
      const signed=await post("/api/sign/"+token,{rawSignatureDataUrl:signature,fieldValues:{f_client_date:"2026-12-16"}});
      if(!signed.ok)throw Error();
      const completed=await fetch(base+"/api/requests/"+created.request.id,{headers:{cookie}});
      if(!completed.ok||(await completed.json()).request.status!=="COMPLETED")throw Error();
      const pdf=await fetch(base+"/api/requests/"+created.request.id+"/pdf",{headers:{cookie}});
      if(!pdf.ok||Buffer.from(await pdf.arrayBuffer()).subarray(0,4).toString()!=="%PDF")throw Error();
    })().catch(()=>{process.exitCode=1})`], { env, cwd: release });
    writeJson(backup + "/stage-verified.json", { id, verifiedAt: new Date().toISOString() });
    say("Isolated stage started at http://127.0.0.1:3038");
    say("Verify health, restored data, login and signing with synthetic test actions before approving cutover.");
    return;
  }
  const state = readJson(backup + "/stage-state.json");
  if (!state.release.startsWith(RELEASES + "/") || !/^standard-esign-stage-[a-z0-9]+$/.test(state.name) ||
      !/^\d{8}t\d{9}z$/.test(state.id)) throw new Error("Invalid stage state");
  if (mode === "cutover") {
    requireFlag("--approve-production-cutover");
    requireFlag("--confirm-stage-accepted");
    requireFlag("--confirm-backup-current");
    requireFlag("--confirm-authentication-accepted");
    if (safeDir(RELEASES, state.release) !== state.release) throw new Error("Invalid release directory");
    if (readJson(backup + "/stage-verified.json").id !== state.id) throw new Error("Stage verification missing");
    verifySource(state.release, true);
    command("Stage health check", "curl", ["-fsS", "http://127.0.0.1:3038/api/health"]);
    const { live, url, schema } = liveConfig();
    if (JSON.stringify(readJson(backup + "/production-config.json")) !== JSON.stringify(live)) throw new Error("Production configuration changed since backup");
    if (!live.APP_SECRET || Buffer.byteLength(live.APP_SECRET) < 32)
      throw new Error("Production session secret requires review");
    if (!live.GOOGLE_CLIENT_ID || !live.GOOGLE_CLIENT_SECRET)
      say("Note: GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET not configured in live env; email/password login will be active.");
    if (fs.existsSync(backup + "/cutover-state.json")) throw new Error("Cutover state already exists");
    spawnSync("pm2", ["delete", "standard-esign-release-" + state.id], { env: baseEnv(), stdio: "ignore" });
    // Keep the currently routed release online and select a fresh loopback port
    // for this candidate. Later cutovers must not assume 3040 is free.
    let productionPort = 0;
    for (let port = 3040; port <= 3050; port++) {
      const listeners = command("Production port check", "ss", ["-H", "-ltnp", "sport = :" + port]);
      if (!listeners.trim()) { productionPort = port; break; }
    }
    if (!productionPort) throw new Error("No free Standard eSign production port is available in 3040-3050");
    const nginxFile = fs.realpathSync(NGINX);
    if (!["/etc/nginx/sites-available/standardesignature.com", NGINX].includes(nginxFile)) throw new Error("Unexpected Nginx configuration location");
    const original = fs.readFileSync(nginxFile, "utf8");
    const routes = [...original.matchAll(/proxy_pass\s+([^;]+);/g)].map((match) => match[1].trim());
    if (routes.length !== 1) throw new Error("Nginx proxy_pass_count=" + routes.length + "; exactly one route is required");
    let currentUpstream;
    try { currentUpstream = new URL(routes[0]); } catch { throw new Error("Nginx upstream is not a direct loopback HTTP URL"); }
    if (currentUpstream.protocol !== "http:" || !["127.0.0.1", "localhost"].includes(currentUpstream.hostname) ||
        currentUpstream.username || currentUpstream.password || currentUpstream.search || currentUpstream.hash ||
        !["", "/"].includes(currentUpstream.pathname))
      throw new Error("Nginx upstream is not a direct loopback HTTP endpoint");
    const previousHealth = spawnSync("curl", ["-fsS", "--max-time", "10", currentUpstream.origin + "/api/health"],
      { env: baseEnv(), encoding: "utf8", timeout: 12000 });
    let previousHealthBody;
    try { previousHealthBody = JSON.parse(previousHealth.stdout || "{}"); } catch { previousHealthBody = {}; }
    if (previousHealth.status !== 0 || previousHealthBody.database !== "connected")
      throw new Error("Current Nginx loopback upstream did not pass the Standard eSignature database health check");
    const oldDirective = "proxy_pass " + routes[0] + ";";
    const updated = original.replace(oldDirective, "proxy_pass http://127.0.0.1:" + productionPort + ";");
    if (updated === original) throw new Error("Verified Nginx upstream directive was not updated");
    if (!fs.existsSync(backup + "/nginx-before-cutover.conf")) privateWrite(backup + "/nginx-before-cutover.conf", original);
    migrate("Additive production migration", state.release, pgEnv(url, schema));
    runLogged("production-db-push", "npx", ["--no-install", "prisma", "db", "push", "--schema=prisma/schema.prisma", "--skip-generate"], { ...baseEnv(), ...live }, state.release, backup);
    const name = "standard-esign-release-" + state.id;
    const env = { ...baseEnv(), ...live, NODE_ENV: "production", PORT: String(productionPort),
      NEXT_PUBLIC_APP_URL: "https://standardesignature.com", STORAGE_DIR: APP + "/storage" };
    command("Release process start", "pm2", ["start", state.release + "/node_modules/next/dist/bin/next", "--name", name, "--cwd", state.release,
      "--output", backup + "/release-output.log", "--error", backup + "/release-error.log",
      "--", "start", "--hostname", "127.0.0.1", "--port", String(productionPort)], { env });
    const productionBase = "http://127.0.0.1:" + productionPort;
    const health = spawnSync("curl", ["-fsS", "--retry", "10", "--retry-delay", "1", "--retry-connrefused", productionBase + "/api/health"], { env: baseEnv(), stdio: "ignore" });
    if (health.status !== 0) throw new Error("New process health check failed. Original proxy remains active.");
    for (const route of ["/", "/login", "/signup"]) {
      const probe = spawnSync("curl", ["-fsS", "--max-time", "15", productionBase + route], { env: baseEnv(), stdio: "ignore" });
      if (probe.status !== 0) throw new Error("New process public route check failed. Original proxy remains active.");
    }
    writeJson(backup + "/cutover-state.json", { nginxFile, name, port: productionPort,
      updatedHash: crypto.createHash("sha256").update(updated).digest("hex") });
    replaceConfig(nginxFile, updated);
    try {
      command("Nginx configuration validation", "nginx", ["-t"]);
      command("Nginx reload", "systemctl", ["reload", "nginx"]);
    } catch (error) {
      replaceConfig(nginxFile, original);
      try { command("Nginx rollback validation", "nginx", ["-t"]); command("Nginx rollback reload", "systemctl", ["reload", "nginx"]); } catch {}
      throw error;
    }
    say("Standard eSign proxy switched to the new loopback process. Verify the public customer journey immediately.");
    return;
  }
  if (mode === "rollback") {
    requireFlag("--approve-proxy-rollback");
    const cut = readJson(backup + "/cutover-state.json");
    const nginxFile = fs.realpathSync(NGINX);
    if (nginxFile !== cut.nginxFile || hash(nginxFile) !== cut.updatedHash) throw new Error("Nginx changed since cutover. Review manually.");
    const current = fs.readFileSync(nginxFile);
    replaceConfig(nginxFile, fs.readFileSync(backup + "/nginx-before-cutover.conf"));
    try {
      command("Nginx validation", "nginx", ["-t"]);
      command("Nginx reload", "systemctl", ["reload", "nginx"]);
    } catch (error) { replaceConfig(nginxFile, current); throw error; }
    say("Proxy restored to its pre-cutover upstream. Additive schema and PM2 processes remain intact.");
    return;
  }
  throw new Error("Unknown operation");
}
main().catch((error) => { say("Operation stopped. " + error.message); process.exitCode = 1; });
