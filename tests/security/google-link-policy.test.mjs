import test from "node:test";
import assert from "node:assert/strict";
import { canUseGoogleIdentity } from "../../src/lib/google-link-policy.ts";

const account = { id: "user-a", email: "owner@example.test", googleSubject: null };
test("email alone cannot link an existing password account", () => {
  assert.equal(canUseGoogleIdentity(account, "subject-a", account.email, null), false);
});
test("linking requires the same signed-in account and email", () => {
  assert.equal(canUseGoogleIdentity(account, "subject-a", account.email, account.id), true);
  assert.equal(canUseGoogleIdentity(account, "subject-a", account.email, "other"), false);
  assert.equal(canUseGoogleIdentity(account, "subject-a", "other@example.test", account.id), false);
});
test("linked accounts require the same Google subject", () => {
  const linked = { ...account, googleSubject: "subject-a" };
  assert.equal(canUseGoogleIdentity(linked, "subject-a", account.email, null), true);
  assert.equal(canUseGoogleIdentity(linked, "subject-b", account.email, null), false);
});
