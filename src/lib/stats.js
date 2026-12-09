import { MAX_GUESSES } from "./constants.js";
import { daysBetween } from "./dates.js";

export const createEmptyStats = () => ({
  played: 0,
  wins: 0,
  streak: 0,
  maxStreak: 0,
  distribution: Array(MAX_GUESSES).fill(0),
  lastPlayedDate: null,
});

const toCount = (value) => (Number.isInteger(value) && value >= 0 ? value : 0);

/** Turn whatever came out of storage into a well-formed stats object. */
export const sanitizeStats = (raw) => {
  const empty = createEmptyStats();
  if (!raw || typeof raw !== "object") return empty;
  const distribution = Array.isArray(raw.distribution)
    ? empty.distribution.map((_, i) => toCount(raw.distribution[i]))
    : empty.distribution;
  return {
    played: toCount(raw.played),
    wins: toCount(raw.wins),
    streak: toCount(raw.streak),
    maxStreak: toCount(raw.maxStreak),
    distribution,
    lastPlayedDate:
      typeof raw.lastPlayedDate === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(raw.lastPlayedDate)
        ? raw.lastPlayedDate
        : null,
  };
};

/**
 * Record the result of a *daily* puzzle. Idempotent: a date that was already
 * recorded (or is older than the last recorded one) returns `stats` untouched.
 */
export const recordResult = (stats, { date, won, guessCount }) => {
  if (stats.lastPlayedDate && date <= stats.lastPlayedDate) return stats;

  const playedYesterday =
    stats.lastPlayedDate && daysBetween(stats.lastPlayedDate, date) === 1;
  const carried = playedYesterday ? stats.streak : 0;
  const streak = won ? carried + 1 : 0;

  const distribution = [...stats.distribution];
  if (won) distribution[guessCount - 1] += 1;

  return {
    played: stats.played + 1,
    wins: stats.wins + (won ? 1 : 0),
    streak,
    maxStreak: Math.max(stats.maxStreak, streak),
    distribution,
    lastPlayedDate: date,
  };
};
