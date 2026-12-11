import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import { paymentCanBeApplied, verifyRazorpaySignature } from "../lib/billing";

test("a Razorpay payment is applied once: PAID orders can't be verified again", () => {
  assert.equal(paymentCanBeApplied("CREATED"), true);
  assert.equal(paymentCanBeApplied("FAILED"), true); // a bad signature first, then the real one
  assert.equal(paymentCanBeApplied("PAID"), false);
  assert.equal(paymentCanBeApplied("SOMETHING_ELSE"), false);
});

test("/api/billing/verify refuses an already-applied payment and claims it atomically", () => {
  const src = readFileSync(new URL("../app/api/billing/verify/route.ts", import.meta.url), "utf8");
  assert.match(src, /paymentCanBeApplied\(payment\.status\)/);
  assert.match(src, /status: \{ in: \["CREATED", "FAILED"\] \}/);
  assert.match(src, /claim\.count !== 1/);
});

test("Razorpay signature check still accepts the right signature only", () => {
  const prev = process.env.RAZORPAY_KEY_SECRET;
  process.env.RAZORPAY_KEY_SECRET = "test_secret_for_unit_tests";
  try {
    const good = createHmac("sha256", "test_secret_for_unit_tests").update("order_1|pay_1").digest("hex");
    assert.equal(verifyRazorpaySignature({ orderId: "order_1", paymentId: "pay_1", signature: good }), true);
    assert.equal(verifyRazorpaySignature({ orderId: "order_1", paymentId: "pay_2", signature: good }), false);
  } finally {
    if (prev === undefined) delete process.env.RAZORPAY_KEY_SECRET;
    else process.env.RAZORPAY_KEY_SECRET = prev;
  }
});
