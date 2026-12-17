import assert from "node:assert/strict";
import test from "node:test";
import { creditBalancesAfterRefund, creditBalancesAfterSend, hasEnoughDocumentCredits } from "../../src/lib/credit-ledger.ts";
import { escapeHtml } from "../../src/lib/html.ts";
import { canSignerSubmit, canTransitionRequestStatus, REQUEST_STATUSES } from "../../src/lib/signing-state.ts";
import { userCanAccessOrganization } from "../../src/lib/organization-access.ts";
import { resolveSafeStoragePath } from "../../src/lib/storage-path.ts";

test("document credit reservation and refund ledger balances are exact", () => {
  assert.equal(hasEnoughDocumentCredits(10, 10), true);
  assert.equal(hasEnoughDocumentCredits(9, 10), false);
  assert.equal(hasEnoughDocumentCredits(-1, 1), false);
  assert.equal(hasEnoughDocumentCredits(1.5, 1), false);
  assert.deepEqual(creditBalancesAfterSend(0, 3), [2, 1, 0]);
  assert.deepEqual(creditBalancesAfterRefund(3, 2), [2, 3]);
  assert.throws(() => creditBalancesAfterSend(-1, 1), RangeError);
});

test("signer claim eligibility and request lifecycle reject replay and terminal transitions", () => {
  assert.equal(REQUEST_STATUSES.length, 9);
  assert.equal(canSignerSubmit("PENDING", "DELIVERED"), true);
  assert.equal(canSignerSubmit("WAITING", "DELIVERED"), false);
  assert.equal(canSignerSubmit("SIGNED", "DELIVERED"), false);
  assert.equal(canSignerSubmit("PENDING", "COMPLETED"), false);
  assert.equal(canTransitionRequestStatus("SENT", "DELIVERED"), true);
  assert.equal(canTransitionRequestStatus("COMPLETED", "SENT"), false);
  assert.equal(canTransitionRequestStatus("EXPIRED", "COMPLETED"), false);
});

test("organization access denies cross-tenant identifiers", () => {
  const user = { role: "ADMIN", organizations: [{ id: "org_a" }] };
  assert.equal(userCanAccessOrganization(user, "org_a"), true);
  assert.equal(userCanAccessOrganization(user, "org_b"), false);
  assert.equal(userCanAccessOrganization({ ...user, role: "SUPER_ADMIN" }, "org_b"), true);
});

test("storage path resolver prevents traversal while preserving nested storage paths", () => {
  const root = "C:\\app\\storage";
  assert.equal(resolveSafeStoragePath(root, "uploads\\sample.pdf"), "C:\\app\\storage\\uploads\\sample.pdf");
  assert.throws(() => resolveSafeStoragePath(root, "..\\secret.pdf"), /Invalid storage path/);
  assert.throws(() => resolveSafeStoragePath(root, "uploads\\..\\..\\secret.pdf"), /Invalid storage path/);
});

test("HTML values are escaped before insertion into notification markup", () => {
  assert.equal(escapeHtml("<script a=\"b\">'&</script>"), "&lt;script a=&quot;b&quot;&gt;&#39;&amp;&lt;/script&gt;");
});
