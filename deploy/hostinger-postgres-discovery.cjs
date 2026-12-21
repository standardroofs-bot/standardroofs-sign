// Read-only. Runs on the VPS through SSH stdin. Never emit environment values or database errors.
const fs = require("node:fs");
const { spawnSync } = require("node:child_process");
const APP = "/var/www/standard-esign";
const say = (key, value) => console.log(key + "=" + String(value).replace(/[\r\n]/g, ""));
const run = (cmd, args, options = {}) => spawnSync(cmd, args, { encoding: "utf8", timeout: 20000, maxBuffer: 2 * 1024 * 1024, ...options });
const available = (name) => run("sh", ["-c", "command -v \"$1\" >/dev/null 2>&1", "sh", name]).status === 0;
const errorKind = (s = "") => /password authentication|authentication failed/i.test(s) ? "authentication" :
  /could not translate|name or service|enotfound/i.test(s) ? "dns" :
  /certificate|ssl|tls/i.test(s) ? "tls" : /refused|timeout|timed out|unreachable/i.test(s) ? "network" :
  /permission denied|insufficient privilege/i.test(s) ? "permission" : "client_or_configuration";
const exists = (p) => { try { fs.accessSync(p); return true; } catch { return false; } };

async function main() {
  const ss = run("ss", ["-ltnp", "sport = :3030"]);
  const line = (ss.stdout || "").split("\n").find((s) => /pid=\d+/.test(s));
  const pid = line?.match(/pid=(\d+)/)?.[1];
  const address = line?.trim().split(/\s+/)[3] || "";
  say("listener_found", !!pid);
  say("listener_binding", !address ? "unknown" : /^(?:127\.0\.0\.1|\[::1\]|::1):/.test(address) ? "loopback" : "non_loopback");
  say("external_reachability", "requires_external_probe_and_firewall_review");
  for (const tool of ["psql", "pg_dump", "pg_restore", "createdb", "tar", "sha256sum", "node", "npm", "pm2", "nginx"]) say("tool_" + tool, available(tool));
  say("release_build_present", exists(APP + "/.next/BUILD_ID"));
  say("protected_env_file_present", exists(APP + "/.env"));
  say("storage_directory_present", exists(APP + "/storage"));
  const inspectSource = (relative, pattern) => {
    try { return pattern.test(fs.readFileSync(APP + "/" + relative, "utf8")); } catch { return "unavailable"; }
  };
  say("login_source_default_panel_indicator", inspectSource("src/app/login/page.tsx", /initial admin login|default admin|administrator credentials/i));
  say("seed_source_admin_default_indicator", inspectSource("prisma/seed.mjs", /admin@|default_admin_password|initialadminpassword/i));
  say("auth_source_session_version_indicator", inspectSource("src/lib/auth.ts", /sessionVersion/));
  say("session_enforcement", "requires_deployed_code_and_session_test");
  if (!pid) { say("database_check", "listener_process_unavailable"); return; }
  let cwd, procEnv;
  try {
    cwd = fs.readlinkSync("/proc/" + pid + "/cwd");
    procEnv = fs.readFileSync("/proc/" + pid + "/environ", "utf8").split("\0").filter(Boolean);
  } catch { say("database_check", "process_environment_unavailable"); return; }
  if (cwd !== APP && !cwd.startsWith(APP + "/")) { say("database_check", "listener_outside_expected_application"); return; }
  for (const item of procEnv) {
    const i = item.indexOf("=");
    if (i > 0 && ["DATABASE_URL", "DIRECT_URL", "STORAGE_DRIVER", "STORAGE_DIR"].includes(item.slice(0, i)))
      process.env[item.slice(0, i)] = item.slice(i + 1);
  }
  process.env.NODE_ENV = "production";
  try {
    const env = require(require.resolve("@next/env", { paths: [APP] }));
    const silent = { info() {}, warn() {}, error() {} };
    env.loadEnvConfig(APP, false, silent);
    say("next_env_loader", "ok");
  } catch { say("next_env_loader", "unavailable"); }
  const runtime = process.env.DATABASE_URL || "";
  const direct = process.env.DIRECT_URL || "";
  say("runtime_url_present", !!runtime);
  say("direct_url_present", !!direct);
  say("storage_driver_local", (process.env.STORAGE_DRIVER || "local").toLowerCase() === "local");
  const storage = process.env.STORAGE_DIR || APP + "/storage";
  say("configured_storage_readable", (() => { try { fs.accessSync(storage, fs.constants.R_OK); return true; } catch { return false; } })());
  const raw = direct || runtime;
  let url;
  try { url = new URL(raw); } catch { say("database_check", "missing_or_invalid_url"); return; }
  if (!["postgres:", "postgresql:"].includes(url.protocol)) { say("database_check", "not_postgresql"); return; }
  say("database_engine", "postgresql");
  say("connection_source", direct ? "direct_url" : "runtime_url");
  say("runtime_and_direct_differ", !!direct && !!runtime && direct !== runtime);
  const schema = url.searchParams.get("schema") || "public";
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(schema)) { say("database_check", "unsupported_schema_identifier"); return; }
  const literal = "'" + schema.replace(/'/g, "''") + "'";
  const query = `SELECT json_build_object(
      'serverVersion', current_setting('server_version_num'),
      'userTable', EXISTS(SELECT 1 FROM information_schema.tables WHERE table_schema=${literal} AND table_name='User'),
    'userColumns', (SELECT coalesce(json_object_agg(column_name, data_type || CASE WHEN is_nullable='NO' THEN ' not null' ELSE '' END), '{}'::json)
      FROM information_schema.columns WHERE table_schema=${literal} AND table_name='User'
      AND column_name IN ('id','email','passwordHash','role','activeOrgId','sessionVersion','googleSubject')),
    'challengeTable', EXISTS(SELECT 1 FROM information_schema.tables WHERE table_schema=${literal} AND table_name='PasswordResetChallenge'),
    'challengeColumns', (SELECT coalesce(json_object_agg(column_name, data_type || CASE WHEN is_nullable='NO' THEN ' not null' ELSE '' END), '{}'::json)
      FROM information_schema.columns WHERE table_schema=${literal} AND table_name='PasswordResetChallenge'
      AND column_name IN ('id','email','codeHash','expiresAt','attempts','consumedAt','createdAt')),
    'subjectUnique', EXISTS(SELECT 1 FROM pg_index i JOIN pg_class t ON t.oid=i.indrelid
      JOIN pg_namespace n ON n.oid=t.relnamespace JOIN pg_attribute a ON a.attrelid=t.oid AND a.attnum=i.indkey[0]
      WHERE n.nspname=${literal} AND t.relname='User' AND a.attname='googleSubject'
      AND i.indisunique AND i.indnatts=1 AND i.indpred IS NULL)
  )::text`;
  async function execute(sql, connection) {
    if (available("psql")) {
      const u = new URL(connection);
      const env = { PATH: process.env.PATH, HOME: process.env.HOME, PGHOST: u.hostname,
        PGPORT: u.port || "5432", PGUSER: decodeURIComponent(u.username),
        PGPASSWORD: decodeURIComponent(u.password), PGDATABASE: decodeURIComponent(u.pathname.slice(1)),
        PGSSLMODE: u.searchParams.get("sslmode") || "prefer", PGCONNECT_TIMEOUT: "8",
        PGOPTIONS: "-c default_transaction_read_only=on" };
      const result = run("psql", ["-X", "-q", "-t", "-A", "-w", "-v", "ON_ERROR_STOP=1", "-c", sql], { env });
      if (result.status === 0) return { value: result.stdout.trim(), client: "psql" };
      say("psql_failure_category", errorKind(result.stderr || ""));
    }
    let db;
    try {
      const { PrismaClient } = require(require.resolve("@prisma/client", { paths: [APP] }));
      db = new PrismaClient({ datasources: { db: { url: connection } }, log: [] });
      const rows = await db.$transaction(async (tx) => {
        await tx.$executeRawUnsafe("SET TRANSACTION READ ONLY");
        return tx.$queryRawUnsafe(sql);
      });
      return { value: Object.values(rows[0])[0], client: "prisma" };
    } catch (e) { return { error: /^P1000/.test(e.code || "") ? "authentication" : /^P1001/.test(e.code || "") ? "network" : "prisma_client_or_configuration" }; }
    finally { if (db) await db.$disconnect().catch(() => {}); }
  }
  if (runtime && direct && runtime !== direct) {
    const test = await execute("SELECT 'ok'::text", runtime);
    say("runtime_connectivity", test.error || "ok");
  }
  const result = await execute(query, raw);
  say("schema_client", result.client || "unavailable");
  if (result.error) { say("database_check", result.error); return; }
  let metadata;
  try { metadata = JSON.parse(result.value); } catch { say("database_check", "invalid_metadata"); return; }
  say("database_check", "ok");
  say("server_version_number", metadata.serverVersion);
  say("user_table", metadata.userTable);
  say("user_columns", JSON.stringify(metadata.userColumns));
  say("challenge_table", metadata.challengeTable);
  say("challenge_columns", JSON.stringify(metadata.challengeColumns));
  say("google_subject_unique", metadata.subjectUnique);
  if (metadata.userColumns.googleSubject) {
    const duplicate = await execute(`SELECT EXISTS(SELECT 1 FROM "${schema.replace(/"/g, '""')}"."User" WHERE "googleSubject" IS NOT NULL GROUP BY "googleSubject" HAVING count(*)>1)::text`, raw);
    say("google_subject_duplicates", duplicate.error ? "check_failed" : duplicate.value === "true" ? "present" : "none");
  } else say("google_subject_duplicates", "not_applicable");
  const cols = metadata.userColumns;
  const challenge = metadata.challengeColumns;
  const expected = { id: "text not null", email: "text not null", codeHash: "text not null",
    expiresAt: "timestamp without time zone not null", attempts: "integer not null",
    consumedAt: "timestamp without time zone", createdAt: "timestamp without time zone not null" };
  const incompatible = ["id", "email", "passwordHash", "role"].some((key) => cols[key] !== "text not null") ||
    (cols.sessionVersion && cols.sessionVersion !== "integer not null") ||
    (cols.googleSubject && cols.googleSubject !== "text") ||
    (metadata.challengeTable && Object.entries(expected).some(([key, type]) => challenge[key] !== type));
  say("additive_schema_precheck", !metadata.userTable || incompatible ? "review_required" : "structurally_possible");
  say("restore_and_migration_test", "not_performed");
}
main().catch(() => { say("discovery_error", "unexpected_failure_no_details_emitted"); process.exitCode = 1; });
