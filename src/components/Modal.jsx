import { useCallback, useEffect, useRef, useState } from "react";
import { CloseIcon } from "./Icons";
import { cx } from "../lib/cx";

const CLOSE_MS = 180;
const FOCUSABLE =
  "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])";

export default function Modal({ title, onClose, children }) {
  const [closing, setClosing] = useState(false);
  const panelRef = useRef(null);
  const timerRef = useRef(null);

  const requestClose = useCallback(() => {
    if (timerRef.current) return;
    setClosing(true);
    timerRef.current = setTimeout(onClose, CLOSE_MS);
  }, [onClose]);

  useEffect(() => {
    const previous = document.activeElement;
    panelRef.current?.focus();
    return () => {
      clearTimeout(timerRef.current);
      if (previous instanceof HTMLElement)
        previous.focus({ preventScroll: true });
    };
  }, []);

  // Escape works wherever focus happens to be.
  useEffect(() => {
    const onEscape = (event) => {
      if (event.key === "Escape") requestClose();
    };
    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, [requestClose]);

  const onKeyDown = (event) => {
    if (event.key !== "Tab") return;
    const items = [...panelRef.current.querySelectorAll(FOCUSABLE)];
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (
      event.shiftKey &&
      (document.activeElement === first ||
        document.activeElement === panelRef.current)
    ) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <div
      className={cx("overlay", closing && "closing")}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) requestClose();
      }}
    >
      <div
        ref={panelRef}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        onKeyDown={onKeyDown}
      >
        <button
          type="button"
          className="icon-btn modal-close"
          aria-label="Close"
          onClick={requestClose}
        >
          <CloseIcon />
        </button>
        {children}
      </div>
    </div>
  );
}
