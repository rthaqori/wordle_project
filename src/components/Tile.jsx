/**
 * status: null | "correct" | "present" | "absent"  (null = not submitted yet)
 * animation: "" | "flip" | "bounce"   (typing "pop" is automatic)
 */
export default function Tile({
  letter = "",
  status = null,
  animation = "",
  index = 0,
}) {
  const state = status ?? (letter ? "tbd" : "empty");
  const anim = animation || (state === "tbd" ? "pop" : "");

  return (
    <div
      className="tile"
      role="gridcell"
      aria-label={letter ? `${letter}${status ? `, ${status}` : ""}` : "empty"}
      data-state={state}
      data-anim={anim}
      style={{ "--i": index }}
    >
      {letter}
    </div>
  );
}
