import { MAX_GUESSES, WORD_LENGTH } from "../lib/constants";
import { cx } from "../lib/cx";
import { evaluateGuess } from "../lib/game";
import Tile from "./Tile";

export default function Board({
  guesses,
  current,
  solution,
  revealed,
  shake,
  celebrate,
  onShakeEnd,
}) {
  const rows = [];

  for (let r = 0; r < MAX_GUESSES; r++) {
    const submitted = r < guesses.length;
    const isCurrent = r === guesses.length;
    const word = submitted ? guesses[r] : isCurrent ? current : "";
    const statuses = submitted ? evaluateGuess(word, solution) : null;

    let animation = "";
    if (submitted && r >= revealed) animation = "flip";
    else if (celebrate && r === guesses.length - 1) animation = "bounce";

    rows.push(
      <div
        key={r}
        className={cx("board-row", isCurrent && shake && "shake")}
        role="row"
        onAnimationEnd={(e) => {
          if (e.animationName === "shake") onShakeEnd();
        }}
      >
        {Array.from({ length: WORD_LENGTH }, (_, i) => (
          <Tile
            key={i}
            index={i}
            letter={word[i] ?? ""}
            status={statuses ? statuses[i] : null}
            animation={animation}
          />
        ))}
      </div>,
    );
  }

  return (
    <div className="board" role="grid" aria-label="Game board">
      {rows}
    </div>
  );
}
