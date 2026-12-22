// Read-only release inspection. Emit fixed categories and timestamp identifiers only.
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { spawnSync } = require("node:child_process");
const backups = "/var/backups/standard-esign";
const releases = "/var/www/standard-esign-releases";
const upload = "/root/standard-esign-pg18-client-20261216/upload-20261221T073808320Z";
const expected = "2b7d4da48903210eb26504767fb65971ba395141c63cfe34b8aa0a1421712bd1";
const say = (key, value) => console.log(key + "=" + value);
const exists = (p) => { try { return fs.statSync(p).isFile(); } catch { return false; } };
const entries = (p) => { try { return fs.readdirSync(p, { withFileTypes: true }); } catch { return []; } };
async function hash(file) {
  const h = crypto.createHash("sha256");
  for await (const chunk of fs.createReadStream(file)) h.update(chunk);
  return h.digest("hex");
}
function classify(file) {
  let fd;
  try {
    fd = fs.openSync(file, "r");
    const size = fs.fstatSync(fd).size;
    const buf = Buffer.alloc(Math.min(size, 1024 * 1024));
    fs.readSync(fd, buf, 0, buf.length, Math.max(0, size - buf.length));
    const s = buf.toString("utf8");
    const patterns = [
      ["disk_full", /ENOSPC|no space left on device/i],
      ["permission", /EACCES|permission denied|operation not permitted/i],
      ["database_auth", /password authentication failed|authentication failed/i],
      ["database_privilege", /must be superuser|permission denied for (?:database|schema|table)|insufficient privilege/i],
      ["database_network", /connection refused|could not connect|connection timed out|ENOTFOUND/i],
      ["database_version", /server version mismatch|server version.*pg_dump version/i],
      ["prisma_configuration", /P10\d{2}|P20\d{2}|P30\d{2}|P1012|Prisma schema validation/i],
      ["dependency_install", /npm ERR!|npm error|ERESOLVE|EUSAGE|EAI_AGAIN/i],
      ["typescript", /error TS\d{4}/],
      ["build", /build failed|failed to compile|next build.*failed/i],
      ["port_bind", /EADDRINUSE|address already in use|listen EACCES/i],
      ["stage_process_exit", /app crashed|exited with code|unstable restarts|process.*exited/i],
      ["stage_server_start", /Error occurred|failed to start|ready in/i],
      ["archive", /unexpected end of file|not in gzip format|tar:.*error/i],
      ["container", /cannot connect to the docker daemon|error response from daemon/i]
    ];
    return patterns.filter(([, re]) => re.test(s)).map(([name]) => name).join(",") || "unclassified";
  } catch { return "unavailable"; }
  finally { if (fd !== undefined) fs.closeSync(fd); }
}
async function main() {
  say("archive_integrity", exists(upload + "/standard-esign-20261222T102047673Z.tar.gz") &&
    await hash(upload + "/standard-esign-20261222T102047673Z.tar.gz") === expected ? "verified" : "review_required");
  try {
    const r = await fetch("http://127.0.0.1:3030/api/health", { signal: AbortSignal.timeout(10000) });
    say("production_health_http", r.status);
    try {
      const body = await r.json();
      say("production_database_healthy", body.database === "connected" ? Boolean(r.ok && body.ok) : "unknown");
    } catch { say("production_database_healthy", "unknown"); }
  } catch { say("production_health", "unavailable"); }
  try {
    const siteFile = fs.realpathSync("/etc/nginx/sites-enabled/standardesignature.com");
    const allowed = ["/etc/nginx/sites-available/standardesignature.com", "/etc/nginx/sites-enabled/standardesignature.com"];
    if (!allowed.includes(siteFile)) throw Error();
    const config = fs.readFileSync(siteFile, "utf8");
    const routes = [...config.matchAll(/proxy_pass\s+([^;]+);/g)].map((match) => match[1].trim());
    say("nginx_site_config_syntax", spawnSync("nginx", ["-t", "-q"], { encoding: "utf8", timeout: 10000 }).status === 0 ? "valid" : "review_required");
    say("nginx_proxy_pass_count", routes.length);
    say("nginx_upstream_shape", routes.length !== 1 ? "multiple_or_missing" :
      /^http:\/\/127\.0\.0\.1:3030$/.test(routes[0]) ? "loopback_3030" :
      /^http:\/\/127\.0\.0\.1:3039$/.test(routes[0]) ? "loopback_3039" :
      /^http:\/\/127\.0\.0\.1:3040$/.test(routes[0]) ? "loopback_3040" :
      /^https?:\/\//.test(routes[0]) ? "other_http_upstream" : "named_or_other_upstream");
  } catch { say("nginx_site_config_syntax", "review_required"); say("nginx_upstream_shape", "unavailable"); }
  try {
    const p = "/var/www/standard-esign/storage";
    if (!fs.statSync(p).isDirectory()) throw Error();
    fs.accessSync(p, fs.constants.R_OK);
    say("production_storage_directory_readable_as_root", true);
  } catch { say("production_storage_directory_readable_as_root", false); }
  const dirs = entries(backups).filter(x => x.isDirectory() && /^\d{8}T\d{9}Z$/.test(x.name))
    .map(x => x.name).sort().reverse();
  say("backup_directory_count", dirs.length);
  if (dirs[0]) {
    const dir = path.join(backups, dirs[0]);
    say("latest_backup_id", dirs[0]);
    for (const file of ["production-config.json", "nginx.conf", "database.dump", "storage.tar.gz",
      "application.tar.gz", "backup-manifest.json", "stage-state.json", "stage-verified.json"]) {
      const full = path.join(dir, file);
      say(file + "_status", exists(full) ? (fs.statSync(full).size > 0 ? "present" : "empty") : "absent");
    }
    for (const log of ["npm-ci.log", "prisma-generate.log", "build.log", "stage-output.log", "stage-error.log"]) {
      if (exists(path.join(dir, log))) say(log + "_category", classify(path.join(dir, log)));
    }
    const completed = ["backup-manifest.json", "database.dump", "storage.tar.gz", "application.tar.gz"]
      .filter(file => exists(path.join(dir, file)));
    say("completed_backup_checkpoints", completed.length ? completed.join(",") : "none");
    const manifestPath = dir + "/backup-manifest.json";
    if (exists(manifestPath)) {
      try {
        const m = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
        const allowed = ["database.dump", "storage.tar.gz", "application.tar.gz", "production-config.json", "nginx.conf",
          ".env", ".env.local", ".env.production", ".env.production.local"];
        if (process.argv.includes("--verify-backup")) {
          for (const name of ["database.dump", "storage.tar.gz", "application.tar.gz", "production-config.json", "nginx.conf"])
            if (!m.hashes[name]) throw Error();
          for (const [name, digest] of Object.entries(m.hashes))
            if (!allowed.includes(name) || !/^[a-f0-9]{64}$/.test(digest) || await hash(dir + "/" + name) !== digest) throw Error();
          say("backup_checksums", "verified");
        } else say("backup_checksums", "manifest_present_not_rehashed");
      } catch { say("backup_checksums", "review_required"); }
    }
    if (process.argv.includes("--verify-backup")) {
      for (const [file, executable, args] of [
        ["database.dump", "pg_restore", ["--list", dir + "/database.dump"]],
        ["storage.tar.gz", "tar", ["-tzf", dir + "/storage.tar.gz"]],
        ["application.tar.gz", "tar", ["-tzf", dir + "/application.tar.gz"]]
      ]) {
        if (!exists(dir + "/" + file)) { say(file + "_readability", "absent"); continue; }
        const check = spawnSync(executable, args, { stdio: "ignore", timeout: 30000 });
        say(file + "_readability", check.status === 0 ? "passed" : "failed");
      }
    }
    const stages = entries(releases).filter(x => x.isDirectory() && /^\d{8}t\d{9}z$/.test(x.name)).map(x => x.name).sort().reverse();
    if (stages[0]) {
      const rel = path.join(releases, stages[0]);
      let checkpoint = exists(path.join(rel, "source-manifest.json")) ? "source_extracted" : "release_directory_created";
      if (fs.existsSync(path.join(dir, "stage-storage-" + stages[0]))) checkpoint = "isolated_storage_restored";
      if (exists(path.join(rel, "node_modules", ".package-lock.json"))) checkpoint = "dependencies_installed";
      if (exists(path.join(rel, ".next", "BUILD_ID"))) checkpoint = "application_built";
      if (exists(path.join(dir, "stage-verified.json"))) checkpoint = "candidate_verified";
      say("latest_stage_checkpoint", checkpoint);
      say("latest_stage_id", stages[0]);
      for (const [file, label] of [
        [path.join(rel, "node_modules", ".package-lock.json"), "npm_ci"],
        [path.join(dir, "prisma-generate.log"), "prisma_generate"],
        [path.join(dir, "build.log"), "build"]
      ]) {
        if (exists(file)) say(label + "_log_category", classify(file));
      }
      const dbName = "standard_esign_stage_" + stages[0].replace(/[^a-z0-9]/g, "");
      const configPath = path.join(dir, "production-config.json");
      if (exists(configPath)) {
        try {
          const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
          const url = new URL(config.DIRECT_URL || config.DATABASE_URL);
          const env = { PATH: process.env.PATH, HOME: process.env.HOME, PGHOST: url.hostname,
            PGPORT: url.port || "5432", PGUSER: decodeURIComponent(url.username), PGPASSWORD: decodeURIComponent(url.password),
            PGDATABASE: "postgres", PGSSLMODE: url.searchParams.get("sslmode") || "prefer",
            PGCONNECT_TIMEOUT: "8", PGOPTIONS: "-c default_transaction_read_only=on" };
          const db = spawnSync("psql", ["-X","-q","-t","-A","-w","-v","ON_ERROR_STOP=1","-c",
            "SELECT EXISTS(SELECT 1 FROM pg_database WHERE datname='" + dbName + "')"], { env, encoding:"utf8", timeout:15000 });
          say("stage_database_created", db.status === 0 ? db.stdout.trim() === "t" : "unknown");
        } catch { say("stage_database_created", "unknown"); }
      }
    } else say("latest_stage_checkpoint", "no_release_directory");
    if (process.argv.includes("--verify-backup")) {
      const check = spawnSync("pg_restore", ["--list", path.join(dir, "database.dump")], { stdio:"ignore", timeout:30000 });
      say("database_archive_listing", check.status === 0 ? "passed" : "failed");
      say("database_archive_exit_code", Number.isInteger(check.status) ? check.status : "unavailable");
      const sums = spawnSync("sha256sum", ["-c", "backup-manifest.sha256"], { cwd: dir, stdio:"ignore", timeout:30000 });
      say("backup_manifest_sha256_file", exists(path.join(dir, "backup-manifest.sha256")) ? "present" : "not_applicable");
      if (sums.status === 0) say("backup_sha256_file_check", "passed");
      const archive = spawnSync("pg_restore", ["--list", path.join(dir, "database.dump")], { encoding:"utf8", timeout:30000, maxBuffer:65536 });
      if (archive.status !== 0) say("database_archive_category", classify(archive.stderr || ""));
      const tarStorage = spawnSync("tar", ["-tzf", path.join(dir, "storage.tar.gz")], { stdio:"ignore", timeout:30000 });
      say("storage_archive_listing", tarStorage.status === 0 ? "passed" : "failed");
      const tarApp = spawnSync("tar", ["-tzf", path.join(dir, "application.tar.gz")], { stdio:"ignore", timeout:30000 });
      say("application_archive_listing", tarApp.status === 0 ? "passed" : "failed");
    }
  }
  const releaseIds = entries(releases).filter(x => x.isDirectory() && /^\d{8}t\d{9}z$/.test(x.name))
    .map(x => x.name).sort().reverse();
  say("release_directory_count", releaseIds.length);
  if (releaseIds[0] && dirs[0] && releaseIds[0] >= dirs[0].toLowerCase()) {
    const rel = releases + "/" + releaseIds[0];
    say("latest_release_id", releaseIds[0]);
    say("release_source_manifest", exists(rel + "/source-manifest.json"));
    say("release_dependencies", fs.existsSync(rel + "/node_modules"));
    say("release_build_id", exists(rel + "/.next/BUILD_ID"));
    const backup = backups + "/" + dirs[0];
    say("stage_storage_present", fs.existsSync(backup + "/stage-storage-" + releaseIds[0]));
    try {
      const config = JSON.parse(fs.readFileSync(backup + "/production-config.json", "utf8"));
      const url = new URL(config.DIRECT_URL || config.DATABASE_URL);
      const env = { PATH: process.env.PATH, HOME: process.env.HOME, PGHOST: url.hostname, PGPORT: url.port || "5432",
        PGUSER: decodeURIComponent(url.username), PGPASSWORD: decodeURIComponent(url.password), PGDATABASE: "postgres",
        PGSSLMODE: url.searchParams.get("sslmode") || "prefer", PGCONNECT_TIMEOUT: "8",
        PGOPTIONS: "-c default_transaction_read_only=on" };
      const name = "standard_esign_stage_" + releaseIds[0];
      const result = spawnSync("psql", ["-X", "-q", "-t", "-A", "-w", "-v", "ON_ERROR_STOP=1", "-c",
        "SELECT EXISTS(SELECT 1 FROM pg_database WHERE datname='" + name + "')"], { env, encoding: "utf8", timeout: 15000 });
      say("stage_database_present", result.status === 0 ? result.stdout.trim() === "t" : "unknown");
    } catch { say("stage_database_present", "unknown"); }
  } else if (releaseIds[0]) {
    say("release_after_latest_backup", false);
  }
  const listener = spawnSync("ss", ["-H", "-ltnp", "sport = :3038"], { encoding: "utf8", timeout: 5000 });
  say("stage_port_listening", listener.status === 0 ? Boolean(listener.stdout.trim()) : "unknown");
  const cutoverListener = spawnSync("ss", ["-H", "-ltnp", "sport = :3039"], { encoding: "utf8", timeout: 5000 });
  say("cutover_port_3039_listening", cutoverListener.status === 0 ? Boolean(cutoverListener.stdout.trim()) : "unknown");
  const managed = spawnSync("pm2", ["jlist"], { encoding: "utf8", timeout: 10000, maxBuffer: 1024 * 1024 });
  if (managed.status === 0) {
    try {
      const apps = JSON.parse(managed.stdout);
      const releasesRunning = apps.filter((app) => /^standard-esign-release-\d{8}t\d{9}z$/.test(app.name || "") &&
        String(app.pm2_env?.pm_cwd || "").startsWith(releases + "/"));
      say("managed_standard_esign_release_count", releasesRunning.length);
      const cutoverPids = [...(cutoverListener.stdout || "").matchAll(/pid=(\d+)/g)].map((match) => Number(match[1]));
      const releaseOwners = releasesRunning.filter((app) => cutoverPids.includes(Number(app.pid)));
      say("cutover_port_3039_owner", !cutoverListener.stdout?.trim() ? "none" :
        cutoverListener.status !== 0 ? "unknown" : releaseOwners.length === 1 ? "managed_standard_esign_release" : "other_or_unmanaged");
      if (releaseOwners.length === 1) say("managed_standard_esign_release_id", releaseOwners[0].name.slice("standard-esign-release-".length));
      const stages = apps.filter((app) => /^standard-esign-stage-\d{8}t\d{9}z$/.test(app.name || "") &&
        String(app.pm2_env?.pm_cwd || "").startsWith(releases + "/"));
      say("managed_standard_esign_stage_count", stages.length);
      if (stages.length) {
        const ids = stages.map((app) => app.name.slice("standard-esign-stage-".length)).sort().reverse();
        say("managed_standard_esign_stage_ids", ids.join(","));
        const listenerPids = [...(listener.stdout || "").matchAll(/pid=(\d+)/g)].map((match) => Number(match[1]));
        say("managed_stage_owns_3038", listenerPids.length
          ? stages.some((app) => listenerPids.includes(Number(app.pid))) : "unknown");
      }
      const currentBackup = dirs[0] && path.join(backups, dirs[0]);
      if (currentBackup && exists(path.join(currentBackup, "stage-state.json"))) {
        try {
          const state = JSON.parse(fs.readFileSync(path.join(currentBackup, "stage-state.json"), "utf8"));
          if (/^standard-esign-stage-\d{8}t\d{9}z$/.test(state.name || "") && /^\d{8}t\d{9}z$/.test(state.id || "")) {
            const app = apps.find((item) => item.name === state.name);
            say("latest_stage_pm2_status", app ? String(app.pm2_env?.status || "unknown") : "missing");
            say("latest_stage_pm2_release_match", app
              ? path.resolve(app.pm2_env?.pm_cwd || "") === path.resolve(state.release || "") : false);
            say("latest_stage_pm2_owns_3038", app && listener.stdout
              ? [...listener.stdout.matchAll(/pid=(\d+)/g)].some((match) => Number(match[1]) === Number(app.pid)) : false);
          }
        } catch { say("latest_stage_pm2_status", "unknown"); }
      }
    } catch { say("managed_standard_esign_stage", "unknown"); }
  } else say("managed_standard_esign_stage", "unavailable");
  say("failure_detail", "prior_helper_did_not_persist_raw_command_exit_codes_or_stderr");
}
main().catch(() => { say("diagnostic", "review_required"); process.exitCode = 1; });
