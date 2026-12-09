import assert from "node:assert/strict";
import { test } from "node:test";
import { createEmptyStats, recordResult, sanitizeStats } from "./stats.js";

test("first win", () => {
  const s = recordResult(createEmptyStats(), {
    date: "2026-12-01",
    won: true,
    guessCount: 3,
  });
  assert.deepEqual(
    [s.played, s.wins, s.streak, s.maxStreak, s.distribution[2]],
    [1, 1, 1, 1, 1],
  );
});
test("consecutive days extend streak; gap resets; loss zeroes", () => {
  let s = createEmptyStats();
  s = recordResult(s, { date: "2026-12-01", won: true, guessCount: 4 });
  s = recordResult(s, { date: "2026-12-02", won: true, guessCount: 2 });
  assert.equal(s.streak, 2);
  s = recordResult(s, { date: "2026-12-04", won: true, guessCount: 5 });
  assert.equal(s.streak, 1);
  assert.equal(s.maxStreak, 2);
  s = recordResult(s, { date: "2026-12-05", won: false, guessCount: 6 });
  assert.equal(s.streak, 0);
  assert.equal(s.played, 4);
  assert.equal(s.wins, 3);
});
test("streak survives month/year boundary", () => {
  let s = recordResult(createEmptyStats(), {
    date: "2026-12-31",
    won: true,
    guessCount: 1,
  });
  s = recordResult(s, { date: "2027-01-01", won: true, guessCount: 1 });
  assert.equal(s.streak, 2);
});
test("idempotent for an already recorded date", () => {
  const s = recordResult(createEmptyStats(), {
    date: "2026-12-01",
    won: true,
    guessCount: 3,
  });
  assert.equal(
    recordResult(s, { date: "2026-12-01", won: true, guessCount: 3 }),
    s,
  );
  assert.equal(
    recordResult(s, { date: "2026-11-30", won: true, guessCount: 3 }),
    s,
  );
});
test("sanitize bad data", () => {
  assert.deepEqual(sanitizeStats("junk"), createEmptyStats());
  const s = sanitizeStats({
    played: -3,
    wins: "x",
    distribution: [1, "a"],
    lastPlayedDate: "nope",
  });
  assert.equal(s.played, 0);
  assert.equal(s.distribution.length, 6);
  assert.equal(s.distribution[0], 1);
  assert.equal(s.lastPlayedDate, null);
});
