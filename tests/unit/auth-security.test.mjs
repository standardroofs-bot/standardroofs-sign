import test from "node:test";
import assert from "node:assert/strict";
import { makeResetAuthorization, readResetAuthorization, keyedHash, safeEqualHex } from "../../src/lib/auth-security.ts";

test("reset authorization is signed and expires", () => {
  const token = makeResetAuthorization("challenge-123", Date.now() + 30_000);
  assert.equal(readResetAuthorization(token)?.challengeId, "challenge-123");
  assert.equal(readResetAuthorization(makeResetAuthorization("challenge-123", Date.now() - 1)), null);
  const [body, signature] = token.split(".");
  assert.equal(readResetAuthorization(`${body}.${signature.slice(0, -1)}x`), null);
});

test("keyed hash comparison rejects modified values", () => {
  const hash = keyedHash("otp:user@example.com:123456");
  assert.equal(safeEqualHex(hash, keyedHash("otp:user@example.com:123456")), true);
  assert.equal(safeEqualHex(hash, keyedHash("otp:user@example.com:123457")), false);
});
