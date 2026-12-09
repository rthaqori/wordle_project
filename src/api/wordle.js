import { WORD_LENGTH } from "../lib/constants";

/**
 * Wordle API
 * ----------
 * Puzzle:  the New York Times' own Wordle endpoint, one JSON document per day
 *          GET https://www.nytimes.com/svc/wordle/v2/YYYY-MM-DD.json
 *          -> { id, solution, print_date, days_since_launch, editor }
 *
 * Guess validation: the NYT does not publish its list of accepted guesses, so a
 * guess is checked against the Free Dictionary API (404 = not a real word).
 *
 * In development requests go through the Vite proxy ("/api/wordle", see
 * vite.config.js). In production they go straight to the NYT unless
 * VITE_WORDLE_API_URL points somewhere else (e.g. your own proxy/rewrite).
 */
const NYT_BASE_URL = "https://www.nytimes.com/svc/wordle/v2";
// const BASE_URL = (
//   import.meta.env.VITE_WORDLE_API_URL ||
//   (import.meta.env.DEV ? "/api/wordle" : NYT_BASE_URL)
// ).replace(/\/+$/, "");

const BASE_URL = (import.meta.env.VITE_WORDLE_API_URL || "/api/wordle") // Forces both local and production to use the proxy
  .replace(/\/+$/, "");

const DICTIONARY_URL = "https://api.dictionaryapi.dev/api/v2/entries/en";

const PUZZLE_TIMEOUT_MS = 8000;
const WORD_CHECK_TIMEOUT_MS = 4000;

export class WordleApiError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = "WordleApiError";
  }
}

/**
 * fetch() with a timeout. A caller-initiated abort is re-thrown untouched
 * (so callers can ignore it); everything else becomes a WordleApiError.
 */
async function request(url, { signal, timeoutMs }) {
  const controller = new AbortController();
  let timedOut = false;

  const forwardAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener("abort", forwardAbort, { once: true });
  }
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
  } catch (err) {
    if (timedOut) {
      throw new WordleApiError("The request timed out. Please try again.", {
        cause: err,
      });
    }
    if (signal?.aborted) throw err;
    throw new WordleApiError(
      "Couldn't reach the Wordle service. Check your connection and try again.",
      { cause: err },
    );
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", forwardAbort);
  }
}

/** Fetch the puzzle published for `date` (YYYY-MM-DD). */
export async function fetchPuzzle(date, { signal } = {}) {
  const response = await request(`${BASE_URL}/${date}.json`, {
    signal,
    timeoutMs: PUZZLE_TIMEOUT_MS,
  });

  if (!response.ok) {
    throw new WordleApiError(
      response.status === 404
        ? "No puzzle was found for that date."
        : `The Wordle service returned an error (${response.status}).`,
    );
  }

  let data;
  try {
    data = await response.json();
  } catch (err) {
    if (signal?.aborted) throw err;
    throw new WordleApiError(
      "The Wordle service sent an unexpected response.",
      {
        cause: err,
      },
    );
  }

  const solution =
    typeof data?.solution === "string"
      ? data.solution.trim().toUpperCase()
      : "";
  if (!new RegExp(`^[A-Z]{${WORD_LENGTH}}$`).test(solution)) {
    throw new WordleApiError("The Wordle service sent an unexpected response.");
  }

  return {
    id: data.id ?? null,
    // The number the real game shows next to its title ("Wordle 1,234").
    number: Number.isInteger(data.days_since_launch)
      ? data.days_since_launch
      : (data.id ?? null),
    date,
    solution,
  };
}

const wordCache = new Map();

/**
 * Is `word` a real English word? Only a definitive "not found" answer rejects
 * a guess; if the dictionary service is slow, rate-limited or offline we let
 * the guess through rather than blocking the game.
 */
export async function isValidWord(word) {
  const key = word.toLowerCase();
  if (wordCache.has(key)) return wordCache.get(key);

  try {
    const response = await request(
      `${DICTIONARY_URL}/${encodeURIComponent(key)}`,
      { timeoutMs: WORD_CHECK_TIMEOUT_MS },
    );
    if (response.status === 404) {
      wordCache.set(key, false);
      return false;
    }
    if (response.ok) {
      wordCache.set(key, true);
      return true;
    }
    return true;
  } catch {
    return true;
  }
}
