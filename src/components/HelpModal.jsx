import Modal from "./Modal";
import Tile from "./Tile";

const Example = ({ word, index, status, text }) => (
  <>
    <div className="example-row">
      {word.split("").map((letter, i) => (
        <Tile key={i} letter={letter} status={i === index ? status : null} />
      ))}
    </div>
    <p>{text}</p>
  </>
);

export default function HelpModal({ onClose }) {
  return (
    <Modal title="How to play" onClose={onClose}>
      <h2 className="modal-title">How to play</h2>
      <p className="lead">Guess the Wordle in 6 tries.</p>
      <ul className="rules">
        <li>Each guess must be a valid 5-letter word.</li>
        <li>The color of a tile shows how close your guess was to the word.</li>
      </ul>
      <h3 className="modal-subtitle">Examples</h3>
      <Example
        word="WEARY"
        index={0}
        status="correct"
        text="W is in the word and in the correct spot."
      />
      <Example
        word="PILLS"
        index={1}
        status="present"
        text="I is in the word but in the wrong spot."
      />
      <Example
        word="VAGUE"
        index={3}
        status="absent"
        text="U is not in the word in any spot."
      />
      <p className="muted small">
        A new puzzle is available every day. Use the shuffle button to play any
        past puzzle.
      </p>
    </Modal>
  );
}
