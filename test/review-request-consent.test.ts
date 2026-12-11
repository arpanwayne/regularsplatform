import { test } from "node:test";
import assert from "node:assert/strict";
import type { Business, Customer, Location } from "@prisma/client";
import { sendReviewRequest } from "../lib/front-desk";

// These customers are stopped before any message or database call is made.
const business = { id: "b1", country: "CA", status: "ACTIVE", defaultChannel: "SMS" } as unknown as Business;
const location = { id: "l1", status: "ACTIVE", googleReviewUrl: "https://g.page/r/example/review" } as unknown as Location;
const now = new Date("2026-12-11T15:00:00Z");
const customer = (over: Partial<Customer>) =>
  ({ id: "c1", phone: "16475550111", consentStatus: "IMPLIED", lastSeenAt: now, lastReviewRequestAt: null, optedOut: false, smsOptedOut: false, ...over }) as unknown as Customer;

test("no review request to a customer who said NO", async () => {
  const r = await sendReviewRequest(business, location, customer({ consentStatus: "DECLINED" }), now);
  assert.deepEqual(r, { ok: false, status: "NO_CONSENT" });
});

test("no review request while the YES/NO is still unanswered", async () => {
  const r = await sendReviewRequest(business, location, customer({ consentStatus: "PENDING" }), now);
  assert.deepEqual(r, { ok: false, status: "NO_CONSENT" });
});

test("Canada: no review request on implied consent older than two years", async () => {
  const r = await sendReviewRequest(business, location, customer({ lastSeenAt: new Date("2024-06-01T00:00:00Z") }), now);
  assert.deepEqual(r, { ok: false, status: "NO_CONSENT" });
});

test("no review link is still reported first", async () => {
  const noLink = { ...location, googleReviewUrl: null } as unknown as Location;
  const r = await sendReviewRequest(business, noLink, customer({ consentStatus: "DECLINED" }), now);
  assert.deepEqual(r, { ok: false, status: "NO_REVIEW_LINK" });
});
