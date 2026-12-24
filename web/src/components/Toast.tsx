// One toast area for the whole site (Figma 7v2, 1.11 "Added to playlist"). A polite live region, so screen
// readers announce each toast; it stays 5 s, pauses while hovered or focused, and has a close button.
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";
import styles from "./Toast.module.css";

export interface ToastInput {
  message: ReactNode;
  /** An optional link, such as "View playlist". */
  action?: { label: string; to: string };
}
interface ToastItem extends ToastInput {
  id: number;
}

const ToastContext = createContext<(t: ToastInput) => void>(() => {});

/** Show a toast: `const toast = useToast(); toast({ message: "Added 12 tracks" })`. */
export const useToast = () => useContext(ToastContext);

const SHOW_MS = 5000;

function Toast({ item, onClose }: { item: ToastItem; onClose: () => void }) {
  const [paused, setPaused] = useState(false);
  const left = useRef(SHOW_MS);
  useEffect(() => {
    if (paused) return;
    const started = Date.now();
    const timer = window.setTimeout(onClose, left.current);
    return () => {
      window.clearTimeout(timer);
      left.current -= Date.now() - started;
    };
  }, [paused, onClose]);
  return (
    <div
      className={styles.toast}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <span className={styles.message}>{item.message}</span>
      {item.action && (
        <Link to={item.action.to} className={styles.action} onClick={onClose}>
          {item.action.label}
        </Link>
      )}
      <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
        ×
      </button>
    </div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const next = useRef(0);
  const show = useCallback((t: ToastInput) => setItems((all) => [...all, { ...t, id: next.current++ }]), []);
  const close = useCallback((id: number) => setItems((all) => all.filter((t) => t.id !== id)), []);
  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className={styles.region} role="status" aria-live="polite">
        {items.map((t) => (
          <Toast key={t.id} item={t} onClose={() => close(t.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}
