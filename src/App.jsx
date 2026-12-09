import { useCallback, useEffect, useState } from "react";
import Board from "./components/Board";
import Header from "./components/Header";
import HelpModal from "./components/HelpModal";
import Keyboard from "./components/Keyboard";
import StatsModal from "./components/StatsModal";
import Toasts from "./components/Toasts";
import { useTheme } from "./hooks/useTheme";
import { useToasts } from "./hooks/useToasts";
import { useWordle } from "./hooks/useWordle";
import { copyToClipboard } from "./lib/clipboard";
import { formatLongDate } from "./lib/dates";
import { onPress } from "./lib/focus";
import { buildShareText } from "./lib/game";
import { hasSeenHelp, markHelpSeen } from "./lib/storage";

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const { toasts, notify } = useToasts();
  const [modal, setModal] = useState(() => (hasSeenHelp() ? null : "help"));

  const game = useWordle({ notify, blocked: modal !== null });
  const {
    phase,
    mode,
    puzzle,
    guesses,
    current,
    revealed,
    shake,
    celebrate,
    status,
    resultReady,
    live,
    stats,
    keyStatuses,
    error,
    pressKey,
    clearShake,
    loadPuzzle,
  } = game;

  const puzzleKey = puzzle ? `${mode}:${puzzle.date}` : null;

  // Show the result dialog once the final flip (and win bounce) has played.
  useEffect(() => {
    if (!resultReady) return;
    const timer = setTimeout(() => setModal("stats"), live ? 1600 : 400);
    return () => clearTimeout(timer);
  }, [resultReady, live, puzzleKey]);

  const closeModal = useCallback(() => {
    setModal((current) => {
      if (current === "help") markHelpSeen();
      return null;
    });
  }, []);

  const startPuzzle = useCallback(
    (nextMode) => {
      setModal(null);
      loadPuzzle(nextMode);
    },
    [loadPuzzle],
  );

  const handleShare = async () => {
    const text = buildShareText({
      number: puzzle.number,
      guesses,
      solution: puzzle.solution,
      mode,
    });
    const ok = await copyToClipboard(text);
    notify(ok ? "Copied results to clipboard" : "Couldn't copy results", 1800);
  };

  let subtitle;
  if (phase === "loading") {
    subtitle = (
      <>
        <span className="spinner" aria-hidden="true" />
        {mode === "daily"
          ? "Fetching today's puzzle…"
          : "Fetching a random puzzle…"}
      </>
    );
  } else if (puzzle) {
    const number =
      puzzle.number != null
        ? ` · No. ${puzzle.number.toLocaleString("en-US")}`
        : "";
    subtitle = (
      <>
        {mode === "daily" ? "Daily" : "Random"}
        {number} · {formatLongDate(puzzle.date)}
        {mode === "random" && (
          <button
            type="button"
            className="link-btn"
            onClick={onPress(() => startPuzzle("daily"))}
          >
            Back to today
          </button>
        )}
      </>
    );
  }

  return (
    <div className="app">
      <Header
        theme={theme}
        onHelp={() => setModal("help")}
        onStats={() => setModal("stats")}
        onRandom={() => startPuzzle("random")}
        onToggleTheme={toggleTheme}
      />
      <div className="subtitle">{phase !== "error" && subtitle}</div>

      <main className="game">
        {phase === "error" ? (
          <div className="error-panel" role="alert">
            <h2 className="modal-title">Couldn&apos;t load the puzzle</h2>
            <p className="muted">{error}</p>
            <button
              type="button"
              className="btn"
              onClick={() => loadPuzzle(mode)}
            >
              Try again
            </button>
          </div>
        ) : (
          <>
            <div className="board-wrap">
              <Board
                guesses={guesses}
                current={current}
                solution={puzzle?.solution ?? ""}
                revealed={revealed}
                shake={shake}
                celebrate={celebrate}
                onShakeEnd={clearShake}
              />
            </div>
            <Keyboard statuses={keyStatuses} onKey={pressKey} />
          </>
        )}
      </main>

      {modal === "help" && <HelpModal onClose={closeModal} />}
      {modal === "stats" && (
        <StatsModal
          stats={stats}
          puzzle={puzzle ?? { date: "", solution: "" }}
          mode={mode}
          status={status}
          guessCount={guesses.length}
          onClose={closeModal}
          onShare={handleShare}
          onRandom={() => startPuzzle("random")}
          onDaily={() => startPuzzle("daily")}
        />
      )}
      <Toasts toasts={toasts} />
    </div>
  );
}
