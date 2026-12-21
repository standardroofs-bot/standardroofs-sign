import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { randomBytes } from "node:crypto";
import path from "node:path";
import { access } from "node:fs/promises";
import { openSync, closeSync } from "node:fs";
import { createServer } from "node:net";

const root = process.cwd();
const lab = path.join(root, "artifacts", "creative-lab", "standard-esign-visual-v3");
await access(path.join(lab, "src", "app", "(marketing)", "hero-scene.tsx"));
const id = Date.now().toString(36);
const port = await new Promise((resolve, reject) => {
  const probe = createServer();
  probe.once("error", reject);
  probe.listen(0, "127.0.0.1", () => {
    const address = probe.address();
    probe.close(() => resolve(address.port));
  });
});
const env = { ...process.env, NODE_ENV: "production", NEXT_DIST_DIR: ".next-visual-" + id, NEXT_TELEMETRY_DISABLED: "1",
  NEXT_PUBLIC_APP_URL: `http://127.0.0.1:${port}`, DATABASE_URL: "file:./visual-lab.db",
  APP_SECRET: randomBytes(48).toString("hex") };
delete env.DIRECT_URL;
const next = path.join(root, "node_modules", "next", "dist", "bin", "next");
const log = openSync(path.join(lab, "visual-build-" + id + ".log"), "wx");
let build;
try {
  build = spawnSync(process.execPath, [next, "build"], { cwd: lab, env, stdio: ["ignore", log, log], timeout: 600000 });
} finally { closeSync(log); }
if (build.status !== 0) throw new Error("Visual build failed. Review the lab build log.");
const server = spawn(process.execPath, [path.join(root, "node_modules", "next", "dist", "bin", "next"),
  "start", "--hostname", "127.0.0.1", "--port", String(port)], { cwd: lab, env, stdio: "ignore" });
try {
  let ready = false;
  for (let i = 0; i < 180; i++) {
    if (server.exitCode !== null) throw new Error("Visual lab server exited");
    try {
      const response = await fetch(`http://127.0.0.1:${port}/`, { signal: AbortSignal.timeout(5000) });
      if (response.ok) { ready = true; break; }
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  if (!ready) throw new Error("Visual lab did not become ready");
  const capture = spawn(process.execPath, [path.join(root, "scripts", "capture-preview.mjs")], {
    cwd: root, env: { ...env, PREVIEW_URL: `http://127.0.0.1:${port}`,
      PREVIEW_SCREENSHOT_DIR: "artifacts/visual-qa/visual-v3-" + id }, stdio: "inherit" });
  const [code] = await once(capture, "exit");
  if (code !== 0) process.exitCode = 1;
} finally {
  if (server.pid && server.exitCode === null) {
    if (process.platform === "win32") spawnSync("taskkill", ["/PID", String(server.pid), "/T", "/F"], { stdio: "ignore" });
    else server.kill();
    server.unref();
  }
}
