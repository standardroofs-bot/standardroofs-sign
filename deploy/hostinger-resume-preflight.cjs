// Read-only preflight. Refuse to duplicate a partially created stage.
const fs = require("node:fs");
const id = process.argv[2] || "";
const backup = "/var/backups/standard-esign/" + id;
const releases = "/var/www/standard-esign-releases";
const upload = "/root/standard-esign-pg18-client-20261216/upload-20261216T065030247Z";
const stop = (reason) => { console.log("resume_preflight=" + reason); process.exit(2); };
if (!/^\d{8}T\d{9}Z$/.test(id)) stop("invalid_backup_id");
try {
  if (!fs.existsSync(backup + "/backup-manifest.json")) stop("backup_manifest_missing");
  if (fs.existsSync(backup + "/stage-state.json") || fs.existsSync(backup + "/stage-verified.json"))
    stop("existing_stage_requires_review");
  const entries = fs.readdirSync(releases, { withFileTypes: true });
  if (entries.some(x => x.isDirectory() && /^\d{8}t\d{9}z$/.test(x.name) && x.name >= id.toLowerCase()))
    stop("partial_release_requires_review");
  if (fs.readdirSync(backup).some(x => x.startsWith("stage-storage-"))) stop("partial_storage_requires_review");
  if (!fs.existsSync(upload + "/standard-esign-20261216T065030247Z.tar.gz")) stop("archive_missing");
  console.log("resume_preflight=ready_for_backup_integrity_check");
} catch { stop("review_required"); }
