// Rebuild and smoke-test the existing isolated Hostinger candidate.
// Production configuration is read-only. All application writes target staging.
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { spawnSync } = require("node:child_process");

const APP = "/var/www/standard-esign";
const BACKUP = "/var/backups/standard-esign/20261216T075606081Z";
const RELEASE = "/var/www/standard-esign-releases/20261216t075613854z";
const ID = "20261216t075613854z";
const DB = "standard_esign_stage_" + ID;
const STORAGE = BACKUP + "/stage-storage-" + ID;
const UPLOAD = "/root/standard-esign-pg18-client-20261216/upload-20261216T065030247Z";
const ARCHIVE = UPLOAD + "/standard-esign-20261216T065030247Z.tar.gz";
const ARCHIVE_SHA = "5a13709456207b437d80d3a068949b7c6c9762091eb6a9b59d4c88f7ecea9356";
const STATE = BACKUP + "/resume-stage-status.json";
const PORT = 3038;
const RUN_ID = new Date().toISOString().replace(/[-:.]/g, "");
const RUN_DIR = BACKUP + "/resume-" + RUN_ID;
const say = (s) => console.log(s);
const must = (ok, message) => { if (!ok) throw new Error(message); };

function digest(file) {
  return crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}
function category(text = "") {
  const rules = [
    ["missing_module", /Cannot find module|Module not found|Can't resolve/i],
    ["disk_full", /ENOSPC|no space left on device/i],
    ["memory", /heap out of memory|Allocation failed|ENOMEM|Killed process|out of memory/i],
    ["database_privilege", /permission denied for (?:database|schema|table)|must be superuser|insufficient privilege/i],
    ["database_auth", /password authentication failed|authentication failed/i],
    ["database_connection", /connection refused|could not connect|timed out|ENOTFOUND/i],
    ["prisma", /Prisma|P10\d{3}|P20\d{3}|P30\d{3}|schema validation/i],
    ["typescript", /error TS\d{4}/],
    ["webpack", /webpack|failed to compile|Build error/i],
    ["dependencies", /npm ERR!|npm error|ERESOLVE|EUSAGE|EAI_AGAIN/i],
    ["permission", /EACCES|permission denied|operation not permitted/i]
  ];
  return rules.filter(([, re]) => re.test(text)).map(([name]) => name).join(",") || "unclassified";
}
function saveState(value) {
  const temp = STATE + ".tmp";
  fs.writeFileSync(temp, JSON.stringify(value, null, 2) + "\n", { mode: 0o600 });
  fs.renameSync(temp, STATE);
}
const state = { releaseId: ID, backupId: path.basename(BACKUP), runId: RUN_ID, checkpoints: {} };
function done(name) {
  state.checkpoints[name] = "passed";
  saveState(state);
  say("checkpoint_" + name + "=passed");
}
function run(name, executable, argv, env, timeout = 900000) {
  const logfile = path.join(RUN_DIR, name + ".log");
  const fd = fs.openSync(logfile, "a", 0o600);
  let result;
  try {
    result = spawnSync(executable, argv, { cwd: RELEASE, env, encoding: "utf8", timeout,
      maxBuffer: 1024 * 1024, stdio: ["ignore", fd, fd] });
  } finally { fs.closeSync(fd); }
  if (result.error || result.status !== 0) {
    let body = "";
    try { body = fs.readFileSync(logfile, "utf8"); } catch {}
    state.failure = { operation: name, exitCode: result.status, spawnError: result.error?.code || null, category: category(body) };
    saveState(state);
    throw new Error("operation=" + name + " exit=" + (result.status ?? "unavailable") +
      " category=" + state.failure.category + " details=private_log");
  }
  done(name);
  return result.stdout || "";
}
function cli(executable, argv, env) {
  const r = spawnSync(executable, argv, { env, encoding: "utf8", timeout: 15000, maxBuffer: 1024 * 1024 });
  must(r.status === 0, "read-only prerequisite failed: " + executable);
  return r.stdout.trim();
}
function productionConfig() {
  const socket = cli("ss", ["-ltnp", "sport = :3030"], process.env);
  const pid = socket.match(/pid=(\d+)/)?.[1];
  must(pid && fs.realpathSync("/proc/" + pid + "/cwd") === APP, "Standard eSign listener check failed");
  const allow = /^(DATABASE_URL|DIRECT_URL|APP_SECRET|NEXT_PUBLIC_APP_URL|STORAGE_DRIVER|STORAGE_DIR|GOOGLE_CLIENT_ID|GOOGLE_CLIENT_SECRET|SMTP_HOST|SMTP_PORT|SMTP_USER|SMTP_PASS|SMTP_FROM|R2_.*|RAZORPAY_.*|WHATSAPP_.*|MSG91_.*|GOOGLE_MAPS_API_KEY|CRON_SECRET|ENABLE_DEMO_BILLING)$/;
  for (const k of Object.keys(process.env)) if (allow.test(k)) delete process.env[k];
  const live = {};
  for (const item of fs.readFileSync("/proc/" + pid + "/environ", "utf8").split("\0")) {
    const i = item.indexOf("=");
    if (i > 0 && allow.test(item.slice(0, i))) live[item.slice(0, i)] = item.slice(i + 1);
  }
  Object.assign(process.env, live, { NODE_ENV: "production" });
  require(require.resolve("@next/env", { paths: [APP] })).loadEnvConfig(APP, false, { info() {}, warn() {}, error() {} });
  for (const k of Object.keys(process.env)) if (allow.test(k)) live[k] = process.env[k];
  const direct = new URL(live.DIRECT_URL || live.DATABASE_URL);
  const runtime = new URL(live.DATABASE_URL);
  const schema = direct.searchParams.get("schema") || "public";
  must(["postgres:", "postgresql:"].includes(direct.protocol) &&
    ["postgres:", "postgresql:"].includes(runtime.protocol) && direct.pathname === runtime.pathname &&
    (runtime.searchParams.get("schema") || "public") === schema &&
    /^[A-Za-z_][A-Za-z0-9_]*$/.test(schema), "production database configuration scope changed");
  return { live, direct, schema };
}
function pgEnvironment(url, schema, database) {
  return { PATH: process.env.PATH, HOME: process.env.HOME, LANG: "C.UTF-8",
    PGHOST: url.hostname, PGPORT: url.port || "5432", PGUSER: decodeURIComponent(url.username),
    PGPASSWORD: decodeURIComponent(url.password), PGDATABASE: database || decodeURIComponent(url.pathname.slice(1)),
    PGSSLMODE: url.searchParams.get("sslmode") || "prefer", PGCONNECT_TIMEOUT: "10",
    PGOPTIONS: "-c search_path=" + schema };
}
function privateOperation(name, executable, argv, env) {
  const r = spawnSync(executable, argv, { env, encoding: "utf8", timeout: 30000, maxBuffer: 1024 * 1024 });
  if (r.status !== 0) throw new Error(name + "_failed_category=" + category(r.stderr || ""));
  return r.stdout.trim();
}
if (process.argv.includes("--self-test")) {
  const root = JSON.parse(fs.readFileSync("package.json", "utf8"));
  const lock = JSON.parse(fs.readFileSync("package-lock.json", "utf8"));
  must(root.devDependencies["@tailwindcss/postcss"] && root.devDependencies.tailwindcss &&
    root.overrides.postcss && root.devDependencies.typescript && root.devDependencies.prisma &&
    root.dependencies["@prisma/client"], "expected locked build dependencies not declared");
  must(lock.packages["node_modules/@tailwindcss/postcss"] && lock.packages["node_modules/tailwindcss"] &&
    Object.keys(lock.packages).some((p) => p.endsWith("/node_modules/postcss")) && lock.packages["node_modules/typescript"] &&
    lock.packages["node_modules/prisma"] && lock.packages["node_modules/@prisma/client"],
    "locked dependency entries missing");
  const plugin = require.resolve("@tailwindcss/postcss");
  require.resolve("postcss", { paths: [path.dirname(plugin)] });
  for (const name of ["tailwindcss", "typescript", "@prisma/client"]) require.resolve(name);
  must(fs.existsSync("node_modules/prisma/build/index.js"), "Prisma CLI binary unavailable locally");
  must(category("Module not found: Can't resolve '@tailwindcss/postcss'").includes("missing_module"),
    "sanitized build error category check failed");
  console.log("stage_resume_self_test=passed");
  process.exit(0);
}
async function smokeTest(env, processName) {
  const result = await (async () => {
    const base = "http://127.0.0.1:" + PORT;
    let healthy = false;
    for (let i = 0; i < 45; i++) {
      try { const r = await fetch(base + "/api/health"); if (r.ok) { healthy = true; break; } } catch {}
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
    if (!healthy) throw Error("stage_health");
    for (const route of ["/", "/login", "/signup"])
      if (!(await fetch(base + route)).ok) throw Error("public_route");
    const post = (url, body, cookie) => fetch(base + url, { method: "POST",
      headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
      body: JSON.stringify(body) });
    const email = "stage-" + crypto.randomBytes(8).toString("hex") + "@example.test";
    const password = crypto.randomBytes(24).toString("hex");
    const signup = await post("/api/auth/signup", { accountType: "BUSINESS", name: "Synthetic Release Test",
      companyName: "Synthetic Release Test", email, password });
    if (signup.status !== 201) throw Error("synthetic_signup");
    const login = await post("/api/auth/login", { email, password });
    if (!login.ok) throw Error("synthetic_login");
    const cookie = login.headers.get("set-cookie")?.split(";")[0];
    if (!cookie) throw Error("synthetic_session");
    if (!(await fetch(base + "/dashboard", { headers: { cookie }, redirect: "manual" })).ok)
      throw Error("protected_dashboard");
    const form = new FormData();
    form.set("name", "Synthetic release template");
    form.set("sampleKind", "quotation");
    const template = await fetch(base + "/api/templates", { method: "POST", headers: { cookie }, body: form });
    if (template.status !== 201) throw Error("synthetic_template");
    const templateData = await template.json();
    const request = await post("/api/requests", { templateId: templateData.template.id,
      title: "Synthetic release agreement", channels: ["NONE"], requireSelfie: false, requireGps: false,
      signers: [{ role: "Client", name: "Synthetic Signer", email: "signer@example.test" }] }, cookie);
    if (request.status !== 201) throw Error("synthetic_request");
    const requestData = await request.json();
    const token = requestData.request.signers[0].token;
    const signature = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/aX8AAAAASUVORK5CYII=";
    if (!(await post("/api/sign/" + token, { rawSignatureDataUrl: signature,
      fieldValues: { f_client_date: "2026-12-16" } })).ok) throw Error("synthetic_signature");
    const detail = await fetch(base + "/api/requests/" + requestData.request.id, { headers: { cookie } });
    if (!detail.ok || (await detail.json()).request.status !== "COMPLETED") throw Error("synthetic_completion");
    const pdf = await fetch(base + "/api/requests/" + requestData.request.id + "/pdf", { headers: { cookie } });
    if (!pdf.ok || Buffer.from(await pdf.arrayBuffer()).subarray(0, 4).toString() !== "%PDF") throw Error("synthetic_pdf");
  })();
  await result;
  saveState({ ...state, checkpoints: { ...state.checkpoints, customer_journey: "passed" },
    stageProcess: processName, stagePort: PORT, verifiedAt: new Date().toISOString() });
  fs.writeFileSync(BACKUP + "/stage-verified.json", JSON.stringify({ id: ID, verifiedAt: new Date().toISOString() }) + "\n",
    { mode: 0o600 });
  say("stage_customer_journey=passed");
}
async function main() {
  must(process.getuid?.() === 0, "run as root on Hostinger");
  process.umask(0o077);
  fs.mkdirSync(RUN_DIR, { mode: 0o700 });
  must(fs.realpathSync(BACKUP) === BACKUP && fs.realpathSync(RELEASE) === RELEASE, "stage paths do not match");
  const backupManifest = JSON.parse(fs.readFileSync(BACKUP + "/backup-manifest.json", "utf8"));
  for (const file of ["database.dump", "storage.tar.gz", "application.tar.gz", "production-config.json", "nginx.conf"])
    must(backupManifest.hashes[file] && digest(path.join(BACKUP, file)) === backupManifest.hashes[file],
      "backup integrity check failed");
  const backupAge = Date.now() - Date.parse(backupManifest.createdAt);
  must(Number.isFinite(backupAge) && backupAge >= 0 && backupAge <= 24 * 60 * 60 * 1000,
    "verified backup is older than 24 hours; refresh it before cutover");
  say("verified_backup_age_minutes=" + Math.floor(backupAge / 60000));
  must(digest(ARCHIVE) === ARCHIVE_SHA, "uploaded source archive checksum failed");
  must(fs.existsSync(RELEASE + "/source-manifest.json") && fs.existsSync(RELEASE + "/node_modules/.package-lock.json"),
    "existing source or dependency checkpoint missing");
  must(!fs.existsSync(BACKUP + "/stage-state.json"), "existing stage state needs review before resume");
  must(!fs.existsSync(RELEASE + "/.next/BUILD_ID") && !fs.existsSync(BACKUP + "/stage-verified.json"),
    "existing build or stage verification detected. Stop and inspect.");
  must(fs.statSync(STORAGE).isDirectory(), "existing staged storage unavailable");
  const sourceManifest = JSON.parse(fs.readFileSync(RELEASE + "/source-manifest.json", "utf8"));
  for (const item of sourceManifest.files) {
    if (["prisma/schema.prisma", "tsconfig.json"].includes(item.path)) continue;
    const file = path.resolve(RELEASE, item.path);
    must(file.startsWith(RELEASE + "/") && fs.lstatSync(file).isFile() &&
      digest(file) === item.sha256, "existing stage source hash mismatch");
  }
  must(digest(RELEASE + "/prisma/schema.prisma") === digest(RELEASE + "/prisma/schema.postgresql.prisma"),
    "prepared PostgreSQL Prisma schema mismatch");
  done("existing_source_and_archive");
  const { live, direct, schema } = productionConfig();
  const savedConfig = JSON.parse(fs.readFileSync(BACKUP + "/production-config.json", "utf8"));
  const sorted = Object.fromEntries(Object.entries(live).sort(([a], [b]) => a.localeCompare(b)));
  must(JSON.stringify(savedConfig) === JSON.stringify(sorted), "production configuration changed since backup");
  done("production_configuration_unchanged");
  const stagePg = pgEnvironment(direct, schema, DB);
  const check = privateOperation("staging_migration_check", "psql",
    ["-X", "-q", "-t", "-A", "-w", "-v", "ON_ERROR_STOP=1", "-c",
      "SELECT json_build_object('user',EXISTS(SELECT 1 FROM information_schema.tables WHERE table_schema='" + schema +
      "' AND table_name='User'),'session',EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema='" + schema +
      "' AND table_name='User' AND column_name='sessionVersion' AND data_type='integer'),'google',EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema='" +
      schema + "' AND table_name='User' AND column_name='googleSubject' AND data_type='text'),'reset',EXISTS(SELECT 1 FROM information_schema.tables WHERE table_schema='" +
      schema + "' AND table_name='PasswordResetChallenge'),'resetColumns',(SELECT count(*) FROM information_schema.columns WHERE table_schema='" +
      schema + "' AND table_name='PasswordResetChallenge' AND column_name IN ('id','email','codeHash','expiresAt','attempts','consumedAt','createdAt')))::text"],
    { ...stagePg, PGOPTIONS: "-c default_transaction_read_only=on" });
  const migration = JSON.parse(check);
  must(migration.user && migration.session && migration.google && migration.reset && Number(migration.resetColumns) === 7,
    "restored staging database or additive migration verification failed");
  done("restored_database_and_migration");
  run("storage_restore_comparison", "tar", ["-dzf", BACKUP + "/storage.tar.gz", "-C", STORAGE],
    { PATH: process.env.PATH, HOME: process.env.HOME }, 600000);
  const stageUrl = new URL(direct.toString());
  stageUrl.pathname = "/" + DB;
  const env = {
    ...Object.fromEntries(["PATH", "HOME", "LANG"].filter((k) => process.env[k]).map((k) => [k, process.env[k]])),
    NODE_ENV: "production", NEXT_TELEMETRY_DISABLED: "1", NEXT_DIST_DIR: ".next",
    DATABASE_URL: stageUrl.toString(), DIRECT_URL: stageUrl.toString(),
    APP_SECRET: crypto.randomBytes(48).toString("hex"), NEXT_PUBLIC_APP_URL: "https://standardesignature.com",
    STORAGE_DRIVER: "local", STORAGE_DIR: STORAGE, GOOGLE_CLIENT_ID: "", GOOGLE_CLIENT_SECRET: "",
    SMTP_HOST: "", SMTP_PORT: "587", SMTP_USER: "", SMTP_PASS: "", SMTP_FROM: "",
    R2_ACCOUNT_ID: "", R2_ACCESS_KEY_ID: "", R2_SECRET_ACCESS_KEY: "", R2_BUCKET_NAME: "", R2_ENDPOINT: "",
    RAZORPAY_KEY_ID: "", RAZORPAY_KEY_SECRET: "", RAZORPAY_MODE: "", RAZORPAY_WEBHOOK_SECRET: "",
    WHATSAPP_API_TOKEN: "", WHATSAPP_CLOUD_API_TOKEN: "", WHATSAPP_PHONE_NUMBER_ID: "",
    WHATSAPP_BUSINESS_ACCOUNT_ID: "", MSG91_AUTH_KEY: "", MSG91_TEMPLATE_ID: "",
    GOOGLE_MAPS_API_KEY: "", CRON_SECRET: "", ENABLE_DEMO_BILLING: "false"
  };
  const disk = fs.statfsSync(RELEASE);
  must(disk.bavail * disk.bsize > 1073741824, "less than 1 GiB available for the locked install and build");
  done("available_build_space");
  run("locked_install_include_dev", "npm", ["ci", "--include=dev", "--no-audit", "--no-fund"],
    { ...env, NODE_ENV: "development" });
  const plugin = require.resolve("@tailwindcss/postcss", { paths: [RELEASE] });
  must(require.resolve("postcss", { paths: [path.dirname(plugin)] }), "locked PostCSS dependency missing");
  for (const name of ["@tailwindcss/postcss", "tailwindcss", "typescript", "@prisma/client"])
    must(require.resolve(name, { paths: [RELEASE] }), "required locked build dependency missing: " + name);
  must(fs.existsSync(path.join(RELEASE, "node_modules", "prisma", "build", "index.js")),
    "locked Prisma CLI executable missing");
  done("required_locked_dependencies");
  run("prisma_generate", "npx", ["--no-install", "prisma", "generate", "--schema=prisma/schema.prisma"], env, 300000);
  done("prisma_client_generation");
  const scrub = [
    'const {PrismaClient}=require("@prisma/client"),bcrypt=require("bcryptjs"),crypto=require("node:crypto");const db=new PrismaClient({log:[]});',
    '(async()=>{if(!new URL(process.env.DATABASE_URL).pathname.startsWith("/' + DB + '"))throw Error();',
    'const passwordHash=await bcrypt.hash(crypto.randomBytes(48).toString("hex"),12);',
    'await db.user.updateMany({data:{passwordHash,googleSubject:null,sessionVersion:{increment:1}}});',
    'const integrations={smtpHost:"",smtpUser:"",smtpPass:"",smtpFrom:"",whatsappWebhookUrl:"",smsWebhookUrl:"",fast2smsApiKey:"",whatsappApiToken:"",msg91AuthKey:""};',
    'await db.organization.updateMany({data:{...integrations,customDatabaseUrl:"",customStorageBucket:"",isEnterpriseDedicated:false,publicBaseUrl:""}});',
    'await db.companySettings.updateMany({data:integrations})})().then(()=>db.$disconnect()).catch(async()=>{await db.$disconnect().catch(()=>{});process.exitCode=1});'
  ].join("");
  run("staging_customer_credential_scrub", "node", ["-e", scrub], env, 300000);
  done("staging_clone_credentials_scrubbed");
  const migrateCheck = [
    'const {PrismaClient}=require("@prisma/client");const fs=require("node:fs"),p=require("node:path"),c=require("node:crypto");const db=new PrismaClient({log:[]}),root=p.resolve(process.env.STORAGE_DIR);',
    '(async()=>{for(const m of ["user","organization","membership","signatureRequest","signer","template","creditTransaction","passwordResetChallenge"])await db[m].findFirst();',
    'for(const m of ["template","signatureRequest"]){let cursor;for(;;){const select=m==="template"?{id:true,pdfPath:true,originalHash:true}:{id:true,originalPdfPath:true,signedPdfPath:true,originalHash:true,signedHash:true};',
    'const rows=await db[m].findMany({select,orderBy:{id:"asc"},take:200,...(cursor?{cursor:{id:cursor},skip:1}:{})});for(const r of rows){const files=m==="template"?[[r.pdfPath,r.originalHash]]:[[r.originalPdfPath,r.originalHash],[r.signedPdfPath,r.signedHash]];',
    'for(const [rel,expected] of files){if(!rel)continue;const f=p.resolve(root,rel);if(!f.startsWith(root+p.sep)||!fs.statSync(f).isFile())throw Error();const b=fs.readFileSync(f);if(/^[a-f0-9]{64}$/i.test(expected||"")&&c.createHash("sha256").update(b).digest("hex")!==expected.toLowerCase())throw Error()}}if(rows.length<200)break;cursor=rows.at(-1).id}}})().then(()=>db.$disconnect()).catch(async()=>{await db.$disconnect().catch(()=>{});process.exitCode=1});'
  ].join("");
  run("restored_prisma_and_document_integrity", "node", ["-e", migrateCheck], env, 600000);
  done("restored_prisma_and_documents");
  run("production_build", "npm", ["run", "build"], env, 1200000);
  must(fs.existsSync(RELEASE + "/.next/BUILD_ID"), "build succeeded without Next build marker");
  done("production_build");
  const port = spawnSync("ss", ["-H", "-ltn", "sport = :3038"], { encoding: "utf8" });
  must(port.status === 0 && !port.stdout.trim(), "staging port 3038 is occupied");
  const processName = "standard-esign-stage-" + RUN_ID.toLowerCase();
  saveState({ ...state, release: RELEASE, database: DB, storage: STORAGE, name: processName,
    id: ID, port: PORT, archiveSha256: ARCHIVE_SHA });
  fs.writeFileSync(BACKUP + "/stage-state.json", JSON.stringify({ release: RELEASE, database: DB,
    storage: STORAGE, name: processName, id: ID, port: PORT, archiveSha256: ARCHIVE_SHA }, null, 2) + "\n",
    { mode: 0o600 });
  const pm2 = spawnSync("pm2", ["start", RELEASE + "/node_modules/next/dist/bin/next", "--name", processName,
    "--cwd", RELEASE, "--output", RUN_DIR + "/stage-output.log", "--error", RUN_DIR + "/stage-error.log",
    "--", "start", "--hostname", "127.0.0.1", "--port", String(PORT)],
    { env, encoding: "utf8", timeout: 30000, maxBuffer: 65536 });
  must(pm2.status === 0, "stage process start failed; exit=" + (pm2.status ?? "unavailable") + " category=" + category(pm2.stderr || ""));
  state.stageProcess = processName;
  done("stage_process_start");
  const health = spawnSync("curl", ["-fsS", "http://127.0.0.1:" + PORT + "/api/health"], { stdio: "ignore", timeout: 15000 });
  must(health.status === 0, "stage health request failed");
  done("stage_health");
  await smokeTest(env, processName);
  fs.writeFileSync(BACKUP + "/stage-verified.json", JSON.stringify({ id: ID, verifiedAt: new Date().toISOString() }) + "\n",
    { mode: 0o600 });
  say("stage_build=passed");
  say("stage_customer_journey=passed");
  say("stage_port=127.0.0.1:" + PORT);
  say("stage_backup_id=" + path.basename(BACKUP));
  say("stage_process=" + processName);
}
main().catch((error) => {
  const message = /^(operation=|existing |backup |uploaded |production |restored |prepared |less than |required |staging |stage |build |Standard eSign listener|run as root|source )/.test(error.message)
    ? error.message : "stage_resume=stopped_review_private_status";
  say("stage_resume=" + message);
  process.exitCode = 1;
});
