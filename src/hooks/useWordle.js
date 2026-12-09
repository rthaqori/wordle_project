import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";
import { fetchPuzzle, isValidWord } from "../api/wordle";
import {
  MAX_GUESSES,
  PRAISE,
  REVEAL_TOTAL_MS,
  WORD_LENGTH,
} from "../lib/constants";
import { formatDate, randomPastDate } from "../lib/dates";
import { getGameStatus, getKeyStatuses } from "../lib/game";
import { recordResult } from "../lib/stats";
import {
  loadDailyProgress,
  loadStats,
  saveDailyProgress,
  saveStats,
} from "../lib/storage";

const initialState = {
  phase: "loading", // loading | ready | error
  mode: "daily", // daily | random
  puzzle: null,
  guesses: [],
  current: "",
  revealed: 0, // how many guesses have finished their flip animation
  checking: false, // waiting on the dictionary API
  shake: false,
  live: false, // true once the player has made a guess this session
  error: null,
};

function reducer(state, action) {
  switch (action.type) {
    case "LOAD_START":
      return { ...initialState, mode: action.mode };
    case "LOAD_SUCCESS":
      return {
        ...initialState,
        phase: "ready",
        mode: state.mode,
        puzzle: action.puzzle,
        guesses: action.guesses,
        revealed: action.guesses.length,
      };
    case "LOAD_ERROR":
      return { ...state, phase: "error", error: action.message };
    case "TYPE":
      if (state.current.length >= WORD_LENGTH) return state;
      return { ...state, current: state.current + action.letter };
    case "BACKSPACE":
      return { ...state, current: state.current.slice(0, -1) };
    case "CHECK_START":
      return { ...state, checking: true };
    case "SHAKE":
      return { ...state, shake: true };
    case "REJECT":
      return { ...state, checking: false, shake: true };
    case "ACCEPT":
      if (
        state.current.length !== WORD_LENGTH ||
        state.guesses.length >= MAX_GUESSES
      ) {
        return { ...state, checking: false };
      }
      return {
        ...state,
        checking: false,
        guesses: [...state.guesses, state.current],
        current: "",
        live: true,
      };
    case "CLEAR_SHAKE":
      return { ...state, shake: false };
    case "REVEAL_DONE":
      return { ...state, revealed: state.guesses.length };
    default:
      return state;
  }
}

export function useWordle({ notify, blocked = false }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [stats, setStats] = useState(loadStats);

  const controllerRef = useRef(null);
  const tokenRef = useRef(0); // invalidates in-flight validations on new puzzle
  const submittingRef = useRef(false);
  const toastedRef = useRef(null);

  const { phase, mode, puzzle, guesses, current, revealed, checking, live } =
    state;
  const solution = puzzle?.solution ?? "";

  const status = puzzle ? getGameStatus(guesses, solution) : "playing";
  const finished = status !== "playing";
  const won = status === "won";
  const revealing = guesses.length > revealed;
  const resultReady = finished && !revealing;
  const celebrate = live && won && resultReady;
  const canInput =
    phase === "ready" && !finished && !revealing && !checking && !blocked;

  /* ---------------------------- loading puzzles --------------------------- */

  const loadPuzzle = useCallback(async (nextMode = "daily") => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    tokenRef.current += 1;
    submittingRef.current = false;
    toastedRef.current = null;
    dispatch({ type: "LOAD_START", mode: nextMode });

    try {
      const date =
        nextMode === "daily" ? formatDate(new Date()) : randomPastDate();
      const loaded = await fetchPuzzle(date, { signal: controller.signal });
      if (controller.signal.aborted) return;
      const restored =
        nextMode === "daily"
          ? loadDailyProgress(loaded.date, loaded.solution)
          : [];
      dispatch({ type: "LOAD_SUCCESS", puzzle: loaded, guesses: restored });
    } catch (err) {
      if (controller.signal.aborted) return;
      dispatch({
        type: "LOAD_ERROR",
        message: err?.message || "Something went wrong loading the puzzle.",
      });
    }
  }, []);

  useEffect(() => {
    loadPuzzle("daily");
    return () => controllerRef.current?.abort();
  }, [loadPuzzle]);

  /* ------------------------------ submitting ------------------------------ */

  const submit = useCallback(async () => {
    if (submittingRef.current || !puzzle) return;

    if (current.length < WORD_LENGTH) {
      dispatch({ type: "SHAKE" });
      notify("Not enough letters");
      return;
    }
    if (guesses.includes(current)) {
      dispatch({ type: "SHAKE" });
      notify("Already guessed");
      return;
    }

    // The answer is always a legal guess; anything else goes to the dictionary.
    if (current !== puzzle.solution) {
      submittingRef.current = true;
      const token = tokenRef.current;
      dispatch({ type: "CHECK_START" });
      let valid;
      try {
        valid = await isValidWord(current);
      } finally {
        if (token === tokenRef.current) submittingRef.current = false;
      }
      if (token !== tokenRef.current) return; // a new puzzle was loaded meanwhile
      if (!valid) {
        dispatch({ type: "REJECT" });
        notify("Not in word list");
        return;
      }
    }
    dispatch({ type: "ACCEPT" });
  }, [current, guesses, puzzle, notify]);

  const pressKey = useCallback(
    (key) => {
      if (!canInput) return;
      if (key === "Enter") submit();
      else if (key === "Backspace") dispatch({ type: "BACKSPACE" });
      else if (/^[a-zA-Z]$/.test(key)) {
        dispatch({ type: "TYPE", letter: key.toUpperCase() });
      }
    },
    [canInput, submit],
  );

  // One physical-keyboard listener, always bound to the latest handler.
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const { key } = event;
      if (key === "Enter") {
        if (event.repeat) return;
        // Let a focused button/link handle its own Enter press.
        if (
          event.target instanceof Element &&
          event.target.closest("button, a, [role='button']")
        ) {
          return;
        }
      }
      if (key === "Enter" || key === "Backspace" || /^[a-zA-Z]$/.test(key)) {
        pressKey(key);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [pressKey]);

  /* ------------------------------- side effects --------------------------- */

  // Mark a guess as revealed once its flip animation has played.
  useEffect(() => {
    if (guesses.length <= revealed) return;
    const timer = setTimeout(
      () => dispatch({ type: "REVEAL_DONE" }),
      REVEAL_TOTAL_MS,
    );
    return () => clearTimeout(timer);
  }, [guesses.length, revealed]);

  // Persist the daily game so a refresh doesn't lose progress.
  useEffect(() => {
    if (phase === "ready" && mode === "daily" && puzzle) {
      saveDailyProgress(puzzle.date, guesses);
    }
  }, [phase, mode, puzzle, guesses]);

  // Record the result of a finished daily puzzle (idempotent).
  useEffect(() => {
    if (mode !== "daily" || !puzzle || !resultReady) return;
    const next = recordResult(stats, {
      date: puzzle.date,
      won,
      guessCount: guesses.length,
    });
    if (next !== stats) {
      saveStats(next);
      setStats(next);
    }
  }, [mode, puzzle, resultReady, won, guesses.length, stats]);

  // Praise / reveal the answer right after the final flip.
  useEffect(() => {
    if (!puzzle || !resultReady || !live) return;
    const key = `${mode}:${puzzle.date}`;
    if (toastedRef.current === key) return;
    toastedRef.current = key;
    if (won) notify(PRAISE[guesses.length - 1] ?? "Nice", 2000);
    else notify(puzzle.solution, 4000);
  }, [puzzle, resultReady, live, won, mode, guesses.length, notify]);

  const keyStatuses = useMemo(
    () => getKeyStatuses(guesses.slice(0, revealed), solution),
    [guesses, revealed, solution],
  );

  const clearShake = useCallback(() => dispatch({ type: "CLEAR_SHAKE" }), []);

  return {
    ...state,
    stats,
    status,
    finished,
    won,
    revealing,
    resultReady,
    celebrate,
    keyStatuses,
    pressKey,
    clearShake,
    loadPuzzle,
  };
}
