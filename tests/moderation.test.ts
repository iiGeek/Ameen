import assert from "node:assert/strict";
import { test } from "node:test";

import { hasContact, isBlocked } from "../lib/moderation.ts";

test("blocks profanity as whole words, with Arabic prefixes", () => {
  assert.equal(isBlocked("كسمك"), true);
  assert.equal(isBlocked("والزب"), true);
  assert.equal(isBlocked("what the fuck"), true);
});

test("does not block innocent words that contain a bad word", () => {
  for (const w of ["مكسور", "يكسب", "زبون", "صباحاً", "Scunthorpe", "shitake", "اللهم اشف أمي"]) {
    assert.equal(isBlocked(w), false, w);
  }
});

test("catches contact details", () => {
  assert.equal(hasContact("كلمني ٠٠٩٦٥٩٩٨٨٧٧٦٦"), true);
  assert.equal(hasContact("visit www.x.com"), true);
  assert.equal(hasContact("me@site.org"), true);
  assert.equal(hasContact("سنة 2020 و 2024"), false);
});
