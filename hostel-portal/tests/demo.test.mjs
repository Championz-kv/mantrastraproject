import test from "node:test";
import assert from "node:assert/strict";
import { day, sample, save, load } from "../src/features/gate/demo.ts";
test("daily QR date changes at midnight in Kolkata", () => {
  assert.equal(day(Date.parse("2026-12-31T18:29:59Z")), "2026-12-31");
  assert.equal(day(Date.parse("2026-12-31T18:30:00Z")), "2027-01-01");
});
test("demo saves both presence states across reloads", () => {
  const storage = new Map();
  Object.defineProperty(globalThis, "localStorage", {
    value: {
      setItem: (k, v) => storage.set(k, v),
      getItem: (k) => storage.get(k),
    },
  });
  const rows = sample();
  for (const inside of [true, false]) {
    rows.unshift({ inside, student: 0, at: Date.now() });
    save(rows);
    assert.equal(load()[0].inside, inside);
  }
});
