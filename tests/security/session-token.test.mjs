import assert from "node:assert/strict";
import crypto from "node:crypto";
import test from "node:test";
import { createSessionToken, verifySessionToken } from "../../src/lib/session-token.ts";

test("signed sessions round-trip, reject tampering, extra segments and expiration", () => {
  const previous = { secret: process.env.APP_SECRET, nodeEnv: process.env.NODE_ENV };
  process.env.APP_SECRET = "test-only-session-secret-that-is-over-32-bytes";
  process.env.NODE_ENV = "test";
  try {
    const token = createSessionToken({ userId: "user-a", email: "a@example.test", role: "ADMIN" });
    assert.equal(verifySessionToken(token)?.userId, "user-a");
    assert.equal(verifySessionToken(token)?.sessionVersion, 0);
    const refreshed = createSessionToken({ userId: "user-a", email: "a@example.test", role: "ADMIN", sessionVersion: 4 });
    assert.equal(verifySessionToken(refreshed)?.sessionVersion, 4);
    assert.equal(verifySessionToken(token + "x"), null);
    assert.equal(verifySessionToken(token + ".extra"), null);
    const payload = Buffer.from(JSON.stringify({ userId: "u", email: "u@example.test", role: "STAFF", exp: Date.now() - 1 })).toString("base64url");
    const signature = crypto.createHmac("sha256", process.env.APP_SECRET).update(payload).digest("base64url");
    assert.equal(verifySessionToken(payload + "." + signature), null);
  } finally {
    if (previous.secret === undefined) delete process.env.APP_SECRET;
    else process.env.APP_SECRET = previous.secret;
    if (previous.nodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previous.nodeEnv;
  }
});

test("production sessions fail closed without a sufficiently long configured secret", () => {
  const previous = { secret: process.env.APP_SECRET, nodeEnv: process.env.NODE_ENV };
  delete process.env.APP_SECRET;
  process.env.NODE_ENV = "production";
  try {
    assert.throws(() => createSessionToken({ userId: "user-a", email: "a@example.test", role: "ADMIN" }), /APP_SECRET/);
    assert.equal(verifySessionToken("a.b"), null);
  } finally {
    if (previous.secret === undefined) delete process.env.APP_SECRET;
    else process.env.APP_SECRET = previous.secret;
    if (previous.nodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previous.nodeEnv;
  }
});
