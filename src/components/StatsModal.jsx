import { useEffect, useState } from "react";
import { formatDate, msUntilNextMidnight } from "../lib/dates";
import { cx } from "../lib/cx";
import Modal from "./Modal";

const pad = (n) => String(n).padStart(2, "0");

function Countdown({ puzzleDate, onNewPuzzle }) {
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  if (puzzleDate !== formatDate(new Date())) {
    return (
      <button type="button" className="btn" onClick={onNewPuzzle}>
        A new puzzle is ready
      </button>
    );
  }

  const total = Math.floor(msUntilNextMidnight() / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return (
    <div className="countdown">
      <div className="stat-label">Next Wordle</div>
      <div className="countdown-time">
        {pad(h)}:{pad(m)}:{pad(s)}
      </div>
    </div>
  );
}

export default function StatsModal({
  stats,
  puzzle,
  mode,
  status,
  guessCount,
  onClose,
  onShare,
  onRandom,
  onDaily,
}) {
  const finished = status !== "playing";
  const winRate = stats.played
    ? Math.round((stats.wins / stats.played) * 100)
    : 0;
  const maxCount = Math.max(...stats.distribution, 1);
  const highlight =
    finished && status === "won" && mode === "daily" ? guessCount - 1 : -1;

  return (
    <Modal title="Statistics" onClose={onClose}>
      {finished && (
        <section className="result">
          <h2 className="modal-title">
            {status === "won" ? "You won!" : "Better luck next time"}
          </h2>
          {status === "lost" && (
            <p className="lead">
              The word was <strong>{puzzle.solution}</strong>
            </p>
          )}
        </section>
      )}

      <h2 className="modal-title">Statistics</h2>
      <div className="stats-grid">
        {[
          [stats.played, "Played"],
          [winRate, "Win %"],
          [stats.streak, "Current streak"],
          [stats.maxStreak, "Max streak"],
        ].map(([value, label]) => (
          <div key={label} className="stat">
            <div className="stat-value">{value}</div>
            <div className="stat-label">{label}</div>
          </div>
        ))}
      </div>
      <p className="muted small center">Daily puzzles only</p>

      <h2 className="modal-title">Guess distribution</h2>
      <div className="distribution">
        {stats.distribution.map((count, i) => (
          <div className="dist-row" key={i}>
            <span className="dist-label">{i + 1}</span>
            <div
              className={cx("dist-bar", i === highlight && "highlight")}
              style={{
                width: `${Math.max(8, (count / maxCount) * 100)}%`,
                animationDelay: `${i * 70}ms`,
              }}
            >
              {count}
            </div>
          </div>
        ))}
      </div>

      <div className="modal-actions">
        {finished && mode === "daily" && (
          <Countdown puzzleDate={puzzle.date} onNewPuzzle={onDaily} />
        )}
        {finished && (
          <button type="button" className="btn" onClick={onShare}>
            Share
          </button>
        )}
        <button type="button" className="btn btn-outline" onClick={onRandom}>
          Random past puzzle
        </button>
        {mode === "random" && (
          <button type="button" className="btn btn-outline" onClick={onDaily}>
            Today&apos;s puzzle
          </button>
        )}
      </div>
    </Modal>
  );
}
