// Read-only, narrow inspection of the existing staged Next.js build log.
const fs = require("node:fs");
const backup = "/var/backups/standard-esign/20261216T075606081Z";
const release = "/var/www/standard-esign-releases/20261216t075613854z";
const log = backup + "/build.log";
const patterns = [
  ["missing_module", /Module not found|Cannot find module|Can't resolve/i],
  ["prisma", /PrismaClientInitializationError|Prisma schema validation|PrismaClient|P10\d{3}|P20\d{3}|P30\d{3}/i],
  ["memory", /JavaScript heap out of memory|Allocation failed|ENOMEM|Killed process|out of memory/i],
  ["disk", /ENOSPC|no space left on device/i],
  ["permission", /EACCES|permission denied|operation not permitted/i],
  ["typescript", /error TS\d{4}/],
  ["eslint", /ESLint must be installed|Failed to load config|ESLint/i],
  ["next_build", /failed to compile|Build error|Error occurred|Error:|failed/i],
  ["network", /ETIMEDOUT|ECONNRESET|EAI_AGAIN|ENETUNREACH/i],
  ["engine", /schema-engine|query-engine|binaryTarget|OpenSSL/i]
];
function redact(s) {
  return s.replace(/\b([A-Z0-9_]*(?:SECRET|TOKEN|PASSWORD|API_KEY|PRIVATE_KEY|DATABASE_URL|DIRECT_URL|SMTP_PASS|PGPASSWORD)[A-Z0-9_]*)\s*[=:]\s*\S+/gi, "$1=[redacted]")
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[email]")
    .replace(/(https?:\/\/)[^/@\s]+:[^/@\s]+@/gi, "$1[redacted]@")
    .replace(/([?&](?:token|secret|key|code|state|password)=)[^&\s]+/gi, "$1[redacted]")
    .replace(/\beyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g, "[token]")
    .slice(0, 260);
}
if (process.argv.includes("--self-test")) {
  const fixture = "Module not found: Can't resolve test-module API_TOKEN=synthetic-secret owner@example.test";
  const safe = redact(fixture);
  const categories = patterns.filter(([, r]) => r.test(fixture)).map(([name]) => name);
  if (!categories.includes("missing_module") || safe.includes("synthetic-secret") || safe.includes("owner@example.test"))
    throw new Error("Diagnostic redaction self-test failed");
  console.log("diagnostic_self_test=passed");
  process.exit(0);
}
try {
  console.log("build_log_present=" + fs.existsSync(log));
  console.log("build_id_present=" + fs.existsSync(release + "/.next/BUILD_ID"));
  console.log("dependency_marker_present=" + fs.existsSync(release + "/node_modules/.package-lock.json"));
  console.log("source_manifest_present=" + fs.existsSync(release + "/source-manifest.json"));
  console.log("node_version=" + process.version);
  if (!fs.existsSync(log)) process.exit(0);
  const s = fs.readFileSync(log, "utf8");
  const lines = s.split(/\r?\n/);
  const findings = lines.map((line, index) => ({ index, line, matches: patterns.filter(([, r]) => r.test(line)).map(([name]) => name) }))
    .filter(x => x.matches.length);
  console.log("build_log_bytes=" + Buffer.byteLength(s));
  console.log("build_error_categories=" + ([...new Set(findings.flatMap(x => x.matches))].join(",") || "none_detected"));
  console.log("build_error_line_count=" + findings.length);
  for (const item of findings.slice(-24)) console.log("build_line_" + item.index + "=" + redact(item.line));
  const exitMatch = s.match(/(?:exit(?:ed)?(?: with)?(?: code)?|exit code)\s*[:=]?\s*(\d+)/ig);
  console.log("recorded_build_exit_code=" + (exitMatch?.at(-1)?.match(/(\d+)$/)?.[1] || "not_recorded"));
} catch { console.log("build_diagnostic=read_error"); process.exitCode = 1; }
