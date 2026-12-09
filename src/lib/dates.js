import { FIRST_PUZZLE_DATE } from "./constants.js";

const MS_PER_DAY = 86_400_000;
const pad = (n) => String(n).padStart(2, "0");

/** Local calendar date as YYYY-MM-DD (never use toISOString: that is UTC). */
export const formatDate = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** Parse YYYY-MM-DD into a local Date at midnight. */
export const parseDate = (value) => {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d);
};

const toUtcDay = (value) => {
  const [y, m, d] = value.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};

/** Whole days from `from` to `to` (both YYYY-MM-DD). DST-safe. */
export const daysBetween = (from, to) =>
  Math.round((toUtcDay(to) - toUtcDay(from)) / MS_PER_DAY);

/**
 * A random puzzle date between the first Wordle and yesterday (inclusive),
 * so "random" never hands out today's daily answer.
 */
export const randomPastDate = (today = new Date(), random = Math.random) => {
  const span = daysBetween(FIRST_PUZZLE_DATE, formatDate(today)); // days before today
  const offset = Math.floor(random() * Math.max(span, 1));
  const start = parseDate(FIRST_PUZZLE_DATE);
  return formatDate(
    new Date(start.getFullYear(), start.getMonth(), start.getDate() + offset),
  );
};

export const msUntilNextMidnight = (now = new Date()) =>
  new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() -
  now.getTime();

export const formatLongDate = (value) =>
  parseDate(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
