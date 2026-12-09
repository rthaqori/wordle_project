import { MAX_GUESSES, WORD_LENGTH } from "./constants.js";

const STATUS_PRIORITY = { absent: 1, present: 2, correct: 3 };

/**
 * Score a guess the way the real game does, including repeated letters:
 * greens are claimed first, then yellows are handed out only while the
 * solution still has unclaimed copies of that letter.
 * Returns an array of "correct" | "present" | "absent".
 */
export const evaluateGuess = (guess, solution) => {
  const result = Array(WORD_LENGTH).fill("absent");
  const unclaimed = {};

  for (let i = 0; i < WORD_LENGTH; i++) {
    if (guess[i] === solution[i]) {
      result[i] = "correct";
    } else {
      unclaimed[solution[i]] = (unclaimed[solution[i]] || 0) + 1;
    }
  }

  for (let i = 0; i < WORD_LENGTH; i++) {
    if (result[i] === "correct") continue;
    if (unclaimed[guess[i]] > 0) {
      result[i] = "present";
      unclaimed[guess[i]] -= 1;
    }
  }

  return result;
};

/** Best known status for every letter seen so far (correct > present > absent). */
export const getKeyStatuses = (guesses, solution) => {
  const statuses = {};
  for (const guess of guesses) {
    evaluateGuess(guess, solution).forEach((status, i) => {
      const letter = guess[i];
      const current = statuses[letter];
      if (!current || STATUS_PRIORITY[status] > STATUS_PRIORITY[current]) {
        statuses[letter] = status;
      }
    });
  }
  return statuses;
};

export const getGameStatus = (guesses, solution) => {
  if (guesses.length > 0 && guesses[guesses.length - 1] === solution) {
    return "won";
  }
  return guesses.length >= MAX_GUESSES ? "lost" : "playing";
};

const EMOJI = { correct: "🟩", present: "🟨", absent: "⬛" };

export const buildShareText = ({ number, guesses, solution, mode }) => {
  const won = getGameStatus(guesses, solution) === "won";
  const score = won ? guesses.length : "X";
  const label =
    number == null ? "Wordle" : `Wordle ${number.toLocaleString("en-US")}`;
  const suffix = mode === "random" ? " (archive)" : "";
  const grid = guesses
    .map((guess) =>
      evaluateGuess(guess, solution)
        .map((s) => EMOJI[s])
        .join(""),
    )
    .join("\n");
  return `${label} ${score}/${MAX_GUESSES}${suffix}\n\n${grid}`;
};
