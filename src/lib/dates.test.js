import assert from "node:assert/strict";
import { test } from "node:test";
import { daysBetween, formatDate, parseDate, randomPastDate } from "./dates.js";

test("format/parse round trip uses local date", () => {
  const d = new Date(2026, 11, 9, 23, 59);
  assert.equal(formatDate(d), "2026-12-09");
  assert.equal(formatDate(parseDate("2021-06-19")), "2021-06-19");
});
test("daysBetween", () => {
  assert.equal(daysBetween("2026-12-09", "2026-12-10"), 1);
  assert.equal(daysBetween("2024-02-28", "2024-03-01"), 2);
  assert.equal(daysBetween("2021-06-19", "2021-06-19"), 0);
});
test("randomPastDate stays in [first puzzle, yesterday]", () => {
  const today = new Date(2026, 11, 10);
  assert.equal(
    randomPastDate(today, () => 0),
    "2021-06-19",
  );
  assert.equal(
    randomPastDate(today, () => 0.999999999),
    "2026-12-09",
  );
  for (let i = 0; i < 500; i++) {
    const d = randomPastDate(today);
    assert.ok(d >= "2021-06-19" && d <= "2026-12-09", d);
  }
});
