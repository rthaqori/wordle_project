import { BackspaceIcon } from "./Icons";
import { cx } from "../lib/cx";

const ROWS = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
  ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "BACKSPACE"],
];

export default function Keyboard({ statuses, onKey }) {
  const renderKey = (key) => {
    const wide = key === "ENTER" || key === "BACKSPACE";
    const mapped =
      key === "ENTER" ? "Enter" : key === "BACKSPACE" ? "Backspace" : key;
    return (
      <button
        key={key}
        type="button"
        tabIndex={-1}
        className={cx("key", wide && "key-wide")}
        data-state={statuses[key] ?? "unused"}
        aria-label={mapped}
        // Keep focus off the on-screen keys so a physical Enter can't re-click them.
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => onKey(mapped)}
      >
        {key === "BACKSPACE" ? (
          <BackspaceIcon />
        ) : key === "ENTER" ? (
          "Enter"
        ) : (
          key
        )}
      </button>
    );
  };

  return (
    <div className="keyboard" aria-label="Keyboard">
      {ROWS.map((row, i) => (
        <div className="key-row" key={i}>
          {i === 1 && <div className="key-spacer" />}
          {row.map(renderKey)}
          {i === 1 && <div className="key-spacer" />}
        </div>
      ))}
    </div>
  );
}
