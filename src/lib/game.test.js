import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildShareText,
  evaluateGuess,
  getGameStatus,
  getKeyStatuses,
} from "./game.js";

const code = (g, s) =>
  evaluateGuess(g, s)
    .map((x) => ({ correct: "G", present: "Y", absent: "." })[x])
    .join("");

test("exact match", () => assert.equal(code("CIGAR", "CIGAR"), "GGGGG"));
test("no overlap", () => assert.equal(code("MOUNT", "BLISS"), "....."));
test("misplaced letters are yellow", () => {
  // TRAYS: R present, A green, S present, T present, O absent
  assert.equal(code("ROAST", "TRAYS"), "Y.GYY");
});
test("repeated guess letters only score as often as the solution has them", () => {
  assert.equal(code("SPEED", "ABIDE"), "..Y.Y"); // one E in solution -> second E grey
  assert.equal(code("LLAMA", "HELLO"), "YY..."); // two Ls in solution -> both yellow
  assert.equal(code("ALLOY", "SMALL"), "YYY..");
  assert.equal(code("GEESE", "THERE"), "..G.G"); // greens claim both Es first
  assert.equal(code("GEESE", "BASIC"), "...Y."); // S present, Es absent
  assert.equal(code("LLLLL", "HELLO"), "..GG.");
  assert.equal(code("EEEEE", "ABIDE"), "....G");
});

test("key statuses keep the best status", () => {
  const s = getKeyStatuses(["CRANE", "NOTES"], "ABIDE");
  assert.equal(s.E, "correct");
  assert.equal(s.A, "present");
  assert.equal(s.C, "absent");
  const t = getKeyStatuses(["EERIE"], "ABIDE"); // E correct at idx4, others absent
  assert.equal(t.E, "correct");
  const u = getKeyStatuses(["SPEED"], "ABIDE"); // E present + E present, D present
  assert.equal(u.E, "present");
  // a green must never be downgraded by a later grey/yellow
  const v = getKeyStatuses(["ABIDE", "EEEEE"], "ABIDE");
  assert.equal(v.E, "correct");
});

test("game status", () => {
  assert.equal(getGameStatus([], "CIGAR"), "playing");
  assert.equal(getGameStatus(["CRANE", "CIGAR"], "CIGAR"), "won");
  assert.equal(getGameStatus(Array(6).fill("CRANE"), "CIGAR"), "lost");
  assert.equal(
    getGameStatus([...Array(5).fill("CRANE"), "CIGAR"], "CIGAR"),
    "won",
  );
});

test("share text", () => {
  const text = buildShareText({
    number: 1234,
    guesses: ["CRANE", "CIGAR"],
    solution: "CIGAR",
    mode: "daily",
  });
  assert.equal(text.split("\n")[0], "Wordle 1,234 2/6");
  assert.ok(text.endsWith("🟩🟩🟩🟩🟩"));
  const lost = buildShareText({
    number: 5,
    guesses: Array(6).fill("CRANE"),
    solution: "CIGAR",
    mode: "random",
  });
  assert.equal(lost.split("\n")[0], "Wordle 5 X/6 (archive)");
});
