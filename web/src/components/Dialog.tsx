// A modal dialog over a scrim (Figma 7v2 Scrim + HUD window, as the Calendar popover): traps focus, closes on
// Escape or a click on the scrim as Cancel, and gives focus back to whatever opened it.
import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from "react";
import styles from "./Dialog.module.css";

export function Dialog({ title, overline, onClose, children }: { title: string; overline?: string; onClose: () => void; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    box.current?.querySelector<HTMLElement>("input, button:not([data-close])")?.focus();
    return () => opener?.focus?.();
  }, []);
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key !== "Tab" || !box.current) return;
    const all = box.current.querySelectorAll<HTMLElement>("button:not([disabled]), input, a[href]");
    const first = all[0];
    const last = all[all.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };
  return (
    <div className={styles.scrim} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={box} className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby={titleId} onKeyDown={onKey}>
        <div className={styles.head}>
          <div>
            <div id={titleId} className={styles.title}>
              {title}
            </div>
            {overline && <div className={styles.overline}>{overline}</div>}
          </div>
          <button type="button" data-close className={styles.close} onClick={onClose} aria-label="Close" />
        </div>
        {children}
      </div>
    </div>
  );
}
