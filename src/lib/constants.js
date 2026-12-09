export const WORD_LENGTH = 5;
export const MAX_GUESSES = 6;

// Date of the very first Wordle puzzle ("CIGAR").
export const FIRST_PUZZLE_DATE = "2021-06-19";

// Keep in sync with the `flip` animation in index.css
// (500ms per tile, each tile starts 250ms after the previous one).
export const FLIP_STAGGER_MS = 250;
export const FLIP_DURATION_MS = 500;
export const REVEAL_TOTAL_MS =
  FLIP_STAGGER_MS * (WORD_LENGTH - 1) + FLIP_DURATION_MS + 50;

export const PRAISE = [
  "Genius",
  "Magnificent",
  "Impressive",
  "Splendid",
  "Great",
  "Phew",
];
