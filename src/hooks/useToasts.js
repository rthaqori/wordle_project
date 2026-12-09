import { useCallback, useEffect, useRef, useState } from "react";

const LEAVE_MS = 250;

export function useToasts() {
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(0);
  const timersRef = useRef(new Set());
  const activeRef = useRef(new Map()); // text -> id, to avoid stacking duplicates

  useEffect(() => {
    const timers = timersRef.current;
    return () => timers.forEach(clearTimeout);
  }, []);

  const dismiss = useCallback((id, text) => {
    setToasts((list) =>
      list.map((t) => (t.id === id ? { ...t, leaving: true } : t)),
    );
    const timer = setTimeout(() => {
      setToasts((list) => list.filter((t) => t.id !== id));
      if (activeRef.current.get(text) === id) activeRef.current.delete(text);
      timersRef.current.delete(timer);
    }, LEAVE_MS);
    timersRef.current.add(timer);
  }, []);

  const notify = useCallback(
    (text, duration = 1500) => {
      if (activeRef.current.has(text)) return;
      const id = ++idRef.current;
      activeRef.current.set(text, id);
      setToasts((list) => [{ id, text, leaving: false }, ...list].slice(0, 4));
      const timer = setTimeout(() => {
        timersRef.current.delete(timer);
        dismiss(id, text);
      }, duration);
      timersRef.current.add(timer);
    },
    [dismiss],
  );

  return { toasts, notify };
}
