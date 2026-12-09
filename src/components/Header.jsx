import { onPress } from "../lib/focus";
import { HelpIcon, MoonIcon, ShuffleIcon, StatsIcon, SunIcon } from "./Icons";

export default function Header({
  theme,
  onHelp,
  onStats,
  onRandom,
  onToggleTheme,
}) {
  return (
    <header className="header">
      <div className="header-side">
        <button
          type="button"
          className="icon-btn"
          aria-label="How to play"
          title="How to play"
          onClick={onPress(onHelp)}
        >
          <HelpIcon />
        </button>
      </div>
      <h1 className="title">Wordle</h1>
      <div className="header-side header-side-right">
        <button
          type="button"
          className="icon-btn"
          aria-label="Random past puzzle"
          title="Random past puzzle"
          onClick={onPress(onRandom)}
        >
          <ShuffleIcon />
        </button>
        <button
          type="button"
          className="icon-btn"
          aria-label="Statistics"
          title="Statistics"
          onClick={onPress(onStats)}
        >
          <StatsIcon />
        </button>
        <button
          type="button"
          className="icon-btn"
          aria-label={
            theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
          }
          title="Toggle theme"
          onClick={onPress(onToggleTheme)}
        >
          {theme === "dark" ? <SunIcon /> : <MoonIcon />}
        </button>
      </div>
    </header>
  );
}
