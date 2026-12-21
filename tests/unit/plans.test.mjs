import assert from "node:assert/strict";
import test from "node:test";
import { getPlanConfig, hasExceededMonthlyDocLimit } from "../../src/lib/plans.ts";

test("document plans match the approved limits and prices", () => {
  const standard = getPlanConfig("PRO");
  const business = getPlanConfig("BUSINESS");
  const businessPro = getPlanConfig("BUSINESS_PRO");

  assert.equal(standard.name, "Standard");
  assert.equal(standard.priceInr, 1500);
  assert.equal(standard.monthlyDocLimit, 100);
  assert.equal(business.monthlyDocLimit, 500);
  assert.equal(business.priceInr, null);
  assert.equal(business.contactOnly, true);
  assert.equal(businessPro.monthlyDocLimit, 1000);
  assert.equal(businessPro.priceInr, null);
  assert.equal(getPlanConfig("FREE").monthlyDocLimit, 10);
});

test("monthly document limits stop at the configured allowance", () => {
  assert.equal(hasExceededMonthlyDocLimit("PRO", 99), false);
  assert.equal(hasExceededMonthlyDocLimit("PRO", 100), true);
  assert.equal(hasExceededMonthlyDocLimit("BUSINESS", 500), true);
});
