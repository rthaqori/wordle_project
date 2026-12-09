import { cx } from "../lib/cx";

export default function Toasts({ toasts }) {
  return (
    <div className="toasts" aria-live="polite" role="status">
      {toasts.map((t) => (
        <div key={t.id} className={cx("toast", t.leaving && "leaving")}>
          {t.text}
        </div>
      ))}
    </div>
  );
}
