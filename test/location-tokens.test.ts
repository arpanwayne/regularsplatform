import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { redactLocation } from "../lib/location-safe";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("redactLocation blanks the WhatsApp and Instagram access tokens but says whether they are set", () => {
  const loc = { id: "loc1", name: "Main", whatsappAccessToken: "EAAG-not-a-real-token", instagramAccessToken: null as string | null };
  const out = redactLocation(loc);
  assert.equal(out.whatsappAccessToken, null);
  assert.equal(out.instagramAccessToken, null);
  assert.equal(out.hasWhatsappToken, true);
  assert.equal(out.hasInstagramToken, false);
  assert.equal(out.name, "Main");
  assert.equal(loc.whatsappAccessToken, "EAAG-not-a-real-token"); // the saved row is not changed
});

test("every API answer that returns a Location goes through redactLocation", () => {
  assert.match(read("app/api/inbox/[customerId]/route.ts"), /location: redactLocation\(r\.customer\.location\)/);
  const list = read("app/api/locations/route.ts");
  assert.match(list, /locations: locations\.map\(redactLocation\)/);
  assert.match(list, /location: redactLocation\(location\)/);
  assert.match(read("app/api/locations/[id]/route.ts"), /location: redactLocation\(updated\)/);
});
