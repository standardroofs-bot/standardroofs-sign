import assert from "node:assert/strict";
import test from "node:test";
import { getPlanConfig, hasExceededMonthlyDocLimit } from "../../src/lib/plans.ts";

test("document plans match the approved limits and prices", () => {
  const personal = getPlanConfig("FREE");
  const standard = getPlanConfig("PRO");
  const business = getPlanConfig("BUSINESS");
  const businessPro = getPlanConfig("BUSINESS_PRO");

  assert.equal(personal.name, "Personal");
  assert.equal(personal.priceInr, 0);
  assert.equal(personal.monthlyDocLimit, 10);
  assert.equal(personal.maxUsers, 1);
  assert.equal(personal.maxSignersPerDoc, 2);

  assert.equal(standard.name, "Standard");
  assert.equal(standard.priceInr, 499);
  assert.equal(standard.yearlyPriceInr, 5988);
  assert.equal(standard.monthlyDocLimit, 100);
  assert.equal(standard.maxUsers, 1);
  assert.equal(standard.maxSignersPerDoc, 3);

  assert.equal(business.name, "Business");
  assert.equal(business.priceInr, 1499);
  assert.equal(business.yearlyPriceInr, 17988);
  assert.equal(business.monthlyDocLimit, 500);
  assert.equal(business.maxUsers, 10);
  assert.equal(business.maxSignersPerDoc, 5);

  assert.equal(businessPro.name, "Business Pro");
  assert.equal(businessPro.priceInr, null);
  assert.equal(businessPro.contactOnly, true);
  assert.equal(businessPro.monthlyDocLimit, -1);
});

test("monthly document limits stop at the configured allowance", () => {
  assert.equal(hasExceededMonthlyDocLimit("PRO", 99), false);
  assert.equal(hasExceededMonthlyDocLimit("PRO", 100), true);
  assert.equal(hasExceededMonthlyDocLimit("BUSINESS", 499), false);
  assert.equal(hasExceededMonthlyDocLimit("BUSINESS", 500), true);
  assert.equal(hasExceededMonthlyDocLimit("BUSINESS_PRO", 10000), false);
});
