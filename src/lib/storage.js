import { MAX_GUESSES, WORD_LENGTH } from "./constants.js";
import { createEmptyStats, sanitizeStats } from "./stats.js";

const KEYS = {
  stats: "wordle:stats",
  daily: "wordle:daily",
  theme: "wordle:theme",
  seenHelp: "wordle:seen-help",
};

const read = (key) => {
  try {
    const raw = window.localStorage.getItem(key);
    return raw == null ? null : JSON.parse(raw);
  } catch {
    return null;
  }
};

const write = (key, value) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable (private mode, quota) - the game still works.
  }
};

export const loadStats = () => {
  const raw = read(KEYS.stats);
  return raw ? sanitizeStats(raw) : createEmptyStats();
};
export const saveStats = (stats) => write(KEYS.stats, stats);

/** Restore today's saved guesses, re-validated against the real solution. */
export const loadDailyProgress = (date, solution) => {
  const saved = read(KEYS.daily);
  if (!saved || saved.date !== date || !Array.isArray(saved.guesses)) return [];

  const guesses = [];
  const shape = new RegExp(`^[A-Z]{${WORD_LENGTH}}$`);
  for (const guess of saved.guesses) {
    if (guesses.length >= MAX_GUESSES) break;
    if (typeof guess !== "string" || !shape.test(guess)) break;
    guesses.push(guess);
    if (guess === solution) break; // nothing can follow a win
  }
  return guesses;
};
export const saveDailyProgress = (date, guesses) =>
  write(KEYS.daily, { date, guesses });

export const loadTheme = () => {
  const saved = read(KEYS.theme);
  return saved === "light" || saved === "dark" ? saved : null;
};
export const saveTheme = (theme) => write(KEYS.theme, theme);

export const hasSeenHelp = () => read(KEYS.seenHelp) === true;
export const markHelpSeen = () => write(KEYS.seenHelp, true);
