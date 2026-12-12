import assert from "node:assert/strict";
import { test } from "node:test";

import { DICTS, fromAcceptLanguage, plural } from "../lib/i18n.ts";

test("Arabic is chosen only when preferred", () => {
  assert.equal(fromAcceptLanguage("ar-KW,ar;q=0.9,en;q=0.8"), "ar");
  assert.equal(fromAcceptLanguage("en-US,en;q=0.9,ar;q=0.8"), "en");
  assert.equal(fromAcceptLanguage("fr-FR"), "en");
  assert.equal(fromAcceptLanguage(null), "en");
});

test("Arabic plurals use every form", () => {
  const f = DICTS.ar.card.prayers;
  assert.equal(plural(f, 0, "ar"), "لا دعوات بعد");
  assert.equal(plural(f, 1, "ar"), "دعوة واحدة");
  assert.equal(plural(f, 2, "ar"), "دعوتان");
  assert.equal(plural(f, 5, "ar"), "٥ دعوات");
  assert.equal(plural(f, 11, "ar"), "١١ دعوة");
  assert.equal(plural(f, 100, "ar"), "١٠٠ دعوة");
});

test("English plurals", () => {
  assert.equal(plural(DICTS.en.card.prayers, 1, "en"), "1 prayer");
  assert.equal(plural(DICTS.en.card.prayers, 3, "en"), "3 prayers");
});

test("both dictionaries have the same keys", () => {
  const keys = (o: unknown, p = ""): string[] =>
    typeof o === "object" && o !== null && !Array.isArray(o)
      ? Object.entries(o).flatMap(([k, v]) => keys(v, p ? `${p}.${k}` : k))
      : [p];
  const ar = keys(DICTS.ar).filter((k) => !k.includes("prayers.") && !k.includes("doneTitle.") && !k.includes("countries."));
  const en = keys(DICTS.en).filter((k) => !k.includes("prayers.") && !k.includes("doneTitle.") && !k.includes("countries."));
  assert.deepEqual(ar.sort(), en.sort());
});
