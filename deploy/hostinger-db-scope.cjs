// Read-only catalog check. Never emit connection values, object names or rows.
const fs = require("node:fs");
const { spawnSync } = require("node:child_process");
const app = "/var/www/standard-esign";
const stop = () => { console.log("database_scope=review_required"); process.exitCode = 1; };
try {
  const ss = spawnSync("ss", ["-ltnp", "sport = :3030"], { encoding: "utf8", timeout: 10000 });
  const pid = ss.stdout?.match(/pid=(\d+)/)?.[1];
  if (!pid || fs.realpathSync("/proc/" + pid + "/cwd") !== app) throw Error();
  const allowed = new Set(["DATABASE_URL", "DIRECT_URL"]);
  for (const key of allowed) delete process.env[key];
  for (const item of fs.readFileSync("/proc/" + pid + "/environ", "utf8").split("\0")) {
    const i = item.indexOf("=");
    if (i > 0 && allowed.has(item.slice(0, i))) process.env[item.slice(0, i)] = item.slice(i + 1);
  }
  process.env.NODE_ENV = "production";
  require(require.resolve("@next/env", { paths: [app] })).loadEnvConfig(app, false, { info() {}, warn() {}, error() {} });
  const url = new URL(process.env.DIRECT_URL || process.env.DATABASE_URL);
  const runtime = new URL(process.env.DATABASE_URL);
  const schema = url.searchParams.get("schema") || "public";
  if (!["postgres:", "postgresql:"].includes(url.protocol) || !["postgres:", "postgresql:"].includes(runtime.protocol) ||
      url.pathname !== runtime.pathname || schema !== (runtime.searchParams.get("schema") || "public") ||
      !/^[A-Za-z_][A-Za-z0-9_]*$/.test(schema)) throw Error();
  const models = ["Organization", "User", "PasswordResetChallenge", "Membership", "CompanySettings",
    "Template", "SignatureRequest", "Signer", "AuditEvent", "ContactInquiry", "CreditTransaction", "_prisma_migrations"];
  const names = models.map((x) => "'" + x + "'").join(",");
  const sql = `WITH namespaces AS (
    SELECT oid,nspname FROM pg_namespace WHERE nspname <> 'information_schema' AND nspname !~ '^pg_'
  ), relations AS (
    SELECT n.nspname,c.relname FROM pg_class c JOIN namespaces n ON n.oid=c.relnamespace
    WHERE c.relkind IN ('r','p','v','m','f','S')
  )
  SELECT json_build_object(
    'required', (SELECT count(*)=2 FROM relations WHERE nspname='${schema}' AND relname IN ('User','Organization')),
    'unexpectedRelations', (SELECT count(*) FROM relations WHERE nspname<>'${schema}' OR relname NOT IN (${names})),
    'otherSchemas', (SELECT count(*) FROM namespaces WHERE nspname<>'${schema}' AND nspname<>'public'),
    'routines', (SELECT count(*) FROM pg_proc p JOIN namespaces n ON n.oid=p.pronamespace),
    'customTypes', (SELECT count(*) FROM pg_type t JOIN namespaces n ON n.oid=t.typnamespace WHERE t.typtype IN ('e','d'))
  )::text`;
  const env = { PATH: process.env.PATH, HOME: process.env.HOME, PGHOST: url.hostname, PGPORT: url.port || "5432",
    PGUSER: decodeURIComponent(url.username), PGPASSWORD: decodeURIComponent(url.password),
    PGDATABASE: decodeURIComponent(url.pathname.slice(1)), PGSSLMODE: url.searchParams.get("sslmode") || "prefer",
    PGCONNECT_TIMEOUT: "8", PGOPTIONS: "-c default_transaction_read_only=on" };
  const result = spawnSync("psql", ["-X", "-q", "-t", "-A", "-w", "-v", "ON_ERROR_STOP=1", "-c", sql],
    { env, encoding: "utf8", timeout: 25000, maxBuffer: 65536 });
  if (result.status !== 0) throw Error();
  const data = JSON.parse(result.stdout.trim());
  const ok = data.required && [data.unexpectedRelations, data.otherSchemas, data.routines, data.customTypes].every((n) => n === 0);
  console.log("unexpected_relations=" + data.unexpectedRelations);
  console.log("other_user_schemas=" + data.otherSchemas);
  console.log("user_routines=" + data.routines);
  console.log("custom_types=" + data.customTypes);
  console.log("required_tables_present=" + Boolean(data.required));
  console.log("database_scope=" + (ok ? "consistent_with_standard_esign" : "review_required"));
  if (!ok) process.exitCode = 2;
} catch { stop(); }
