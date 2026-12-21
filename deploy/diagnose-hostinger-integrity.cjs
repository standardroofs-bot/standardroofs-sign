

// Read-only diagnosis of the existing staged Prisma/document check. Emits no customer paths or rows.
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const APP = "/var/www/standard-esign";
const BACKUP = "/var/backups/standard-esign/20261216T075606081Z";
const RELEASE = "/var/www/standard-esign-releases/20261216t075613854z";
const ID = "20261216t075613854z";
const DB = "standard_esign_stage_" + ID;
const STORAGE = BACKUP + "/stage-storage-" + ID;
const patterns = [
  ["missing_module", /Cannot find module|Module not found|Can't resolve/i],
  ["prisma_schema_or_client", /PrismaClientInitializationError|PrismaClientKnownRequestError|PrismaClientValidationError|P10\d{3}|P20\d{3}|P30\d{3}|Unknown arg|Invalid `.*` invocation/i],
  ["database_connection_or_auth", /password authentication failed|P1000|P1001|ECONNREFUSED|connection refused|timed out/i],
  ["missing_database_object", /P2021|P2022|does not exist|relation .* missing|column .* missing/i],
  ["missing_document_file", /ENOENT|no such file/i],
  ["document_permission", /EACCES|EPERM|permission denied/i],
  ["document_hash_or_path_assertion", /hash|outside storage|symlink|not a file|file read/i],

  
  ["memory_or_disk", /ENOMEM|out of memory|ENOSPC|no space left/i]
];
function safeLines(s) {
  return s.split(/\r?\n/).filter((line) => patterns.some(([, re]) => re.test(line)))
    .slice(-12).map((line) => line
      .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[email]")
      .replace(/(postgres(?:ql)?:\/\/)[^\s@]+@/gi, "$1[redacted]@")
      .replace(/\b([A-Z0-9_]*(?:SECRET|TOKEN|PASSWORD|API_KEY|DATABASE_URL|DIRECT_URL|SMTP_PASS)[A-Z0-9_]*)\s*[=:]\s*\S+/gi, "$1=[redacted]")
      .replace(/(?:\/[^\s:]+){2,}/g, "[private-path]")
      .slice(0, 220));
}
if (process.argv.includes("--self-test")) {
  const sample = "ENOENT: no such file /var/private/customer.pdf postgres://user:pass@example/db";
  if (!patterns.some(([n, re]) => n === "missing_document_file" && re.test(sample)) || safeLines(sample).join("").includes("customer.pdf"))
    throw new Error("diagnostic redaction self-test failed");
  console.log("diagnostic_self_test=passed");
  process.exit(0);
}
const say = (k, v) => console.log(k + "=" + String(v).replace(/[\r\n]/g, ""));
const bucket = (s) => /ENOENT|no such file/i.test(s) ? "missing_file" :
  /EACCES|EPERM|permission denied/i.test(s) ? "file_permission" :
  /P1000|authentication failed/i.test(s) ? "database_authentication" :
  /P1001|ECONNREFUSED|connection refused|timed out/i.test(s) ? "database_connection" :
  /P2021|does not exist|relation .* missing/i.test(s) ? "database_table_or_schema" :
  /P2022|column .* does not exist/i.test(s) ? "database_column" :
  /PrismaClientInitializationError|PrismaClientKnownRequestError|PrismaClientValidationError/i.test(s) ? "prisma_client_or_query" :
  /SyntaxError|Unexpected token/i.test(s) ? "verifier_syntax" : "unclassified";
async function main() {
  const statusFile = BACKUP + "/resume-stage-status.json";
  const state = JSON.parse(fs.readFileSync(statusFile, "utf8"));
  say("failed_operation", state.failure?.operation || "not_in_status");
  say("recorded_exit_code", state.failure?.exitCode ?? "not_recorded");
  say("recorded_error_category", state.failure?.category || "not_recorded");
  const runId = state.runId;
  if (!/^\d{8}T\d{9}Z$/.test(runId || "")) throw Error();
  const log = BACKUP + "/resume-" + runId + "/restored_prisma_and_document_integrity.log";
  say("private_log_path", log);
  if (!fs.existsSync(log)) { say("private_log_status", "missing"); return; }
  const text = fs.readFileSync(log, "utf8");
  say("private_log_status", "present");
  say("private_log_error_categories", [...new Set(patterns.filter(([, re]) => re.test(text)).map(([n]) => n))].join(",") || "unclassified");
  say("sanitized_actionable_lines_begin", "true");
  for (const line of safeLines(text)) say("sanitized_log_detail", line);
  say("sanitized_actionable_lines_end", "true");

  const ss = require("node:child_process").spawnSync("ss", ["-ltnp", "sport = :3030"], { encoding: "utf8" });
  const pid = ss.stdout?.match(/pid=(\d+)/)?.[1];
  if (!pid || fs.realpathSync("/proc/" + pid + "/cwd") !== APP) throw Error();
  const allow = /^(DATABASE_URL|DIRECT_URL|APP_SECRET|NEXT_PUBLIC_APP_URL|STORAGE_DRIVER|STORAGE_DIR|GOOGLE_CLIENT_ID|GOOGLE_CLIENT_SECRET|SMTP_HOST|SMTP_PORT|SMTP_USER|SMTP_PASS|SMTP_FROM|R2_.*|RAZORPAY_.*|WHATSAPP_.*|MSG91_.*|GOOGLE_MAPS_API_KEY|CRON_SECRET|ENABLE_DEMO_BILLING)$/;
  for (const k of Object.keys(process.env)) if (allow.test(k)) delete process.env[k];
  const live = {};
  for (const item of fs.readFileSync("/proc/" + pid + "/environ", "utf8").split("\0")) {
    const i = item.indexOf("=");
    if (i > 0 && allow.test(item.slice(0, i))) live[item.slice(0, i)] = item.slice(i + 1);
  }
  Object.assign(process.env, live, { NODE_ENV: "production" });
  require(require.resolve("@next/env", { paths: [APP] })).loadEnvConfig(APP, false, { info() {}, warn() {}, error() {} });
  const direct = new URL(process.env.DIRECT_URL || process.env.DATABASE_URL);
  const stage = new URL(direct.toString());
  stage.pathname = "/" + DB;
  const { PrismaClient } = require(path.join(RELEASE, "node_modules", "@prisma", "client"));
  const prisma = new PrismaClient({ datasources: { db: { url: stage.toString() } }, log: [] });
  const root = fs.realpathSync(STORAGE);
  let issue = "none";
  try {
    for (const model of ["user", "organization", "membership", "signatureRequest", "signer", "template",
      "creditTransaction", "passwordResetChallenge"]) {
      if (!prisma[model]) { issue = "prisma_model_unavailable"; break; }
      await prisma[model].findFirst();
    }
    if (issue === "none") {
      for (const model of ["template", "signatureRequest"]) {
        let cursor;
        for (;;) {
          const select = model === "template" ? { id: true, pdfPath: true, originalHash: true } :
            { id: true, originalPdfPath: true, signedPdfPath: true, originalHash: true, signedHash: true };
          const rows = await prisma[model].findMany({ select, orderBy: { id: "asc" }, take: 100,
            ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}) });
          for (const row of rows) {
            const refs = model === "template" ? [[row.pdfPath, row.originalHash]] :
              [[row.originalPdfPath, row.originalHash], [row.signedPdfPath, row.signedHash]];
            for (const [relative, expected] of refs) {
              if (!relative) continue;
              let full, real;
              try {
                full = path.resolve(root, relative);
                if (!full.startsWith(root + path.sep)) { issue = model + "_path_outside_storage"; break; }
                real = fs.realpathSync(full);
                if (!real.startsWith(root + path.sep)) { issue = model + "_symlink_outside_storage"; break; }
                const stat = fs.statSync(real);
                if (!stat.isFile()) { issue = model + "_not_a_file"; break; }
                if (/^[a-f0-9]{64}$/i.test(expected || "")) {
                  const actual = crypto.createHash("sha256").update(fs.readFileSync(real)).digest("hex");
                  if (actual !== expected.toLowerCase()) { issue = model + "_hash_mismatch"; break; }
                }
              } catch (e) { issue = e.code === "ENOENT" ? model + "_file_missing" :
                e.code === "EACCES" || e.code === "EPERM" ? model + "_file_permission" : model + "_file_read_error"; }
              if (issue !== "none") break;
            }
            if (issue !== "none") break;
          }
          if (issue !== "none" || rows.length < 100) break;
          cursor = rows.at(-1).id;
        }
        if (issue !== "none") break;
      }
    }
    say("stage_prisma_and_document_integrity", issue);
  } catch (e) {
    say("stage_prisma_and_document_integrity", bucket((e && e.constructor && e.constructor.name) || ""));
  } finally { await prisma.$disconnect().catch(() => {}); }
}
main().catch(() => { say("diagnostic", "review_required"); process.exitCode = 1; });
