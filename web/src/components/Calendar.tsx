// The Calendar popover (Figma 7v2 Breadcrumbs & filters, frames 1.04 and 2.03): pick a start and end date
// on a month grid or in the two fields, over a scrim. It traps focus, closes on Escape or Cancel without
// changing anything, and gives focus back to whatever opened it. Dates are ISO "YYYY-MM-DD" strings.
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Button } from "./ui";
import styles from "./Calendar.module.css";

const DAY = 86_400_000;
const toDate = (iso: string) => new Date(`${iso}T00:00:00Z`);
const toIso = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (iso: string, n: number) => toIso(new Date(toDate(iso).getTime() + n * DAY));
const addMonths = (iso: string, n: number) => {
  const d = toDate(iso);
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + n);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, last));
  return toIso(d);
};
const clamp = (iso: string, min: string, max: string) => (iso < min ? min : iso > max ? max : iso);
const monthTitle = (iso: string) => toDate(iso).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const short = (iso: string) => toDate(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const long = (iso: string) => toDate(iso).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];

/** The month's days in Monday-first weeks, with nulls before the 1st. */
function monthCells(iso: string): (string | null)[] {
  const first = toDate(`${iso.slice(0, 7)}-01`);
  const lead = (first.getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  return [...Array<null>(lead).fill(null), ...Array.from({ length: days }, (_, i) => toIso(new Date(first.getTime() + i * DAY)))];
}

export interface DateRange {
  start: string;
  end: string;
}

export function CalendarPopover({
  title = "Calendar",
  value,
  min,
  max,
  onApply,
  onCancel,
}: {
  title?: string;
  value: DateRange;
  /** First and last dates with data; nothing outside them can be picked. */
  min: string;
  max: string;
  onApply: (range: DateRange) => void;
  onCancel: () => void;
}) {
  const [range, setRange] = useState(value);
  // Picking: the first click sets the start, the second the end.
  const [picking, setPicking] = useState<"start" | "end">("start");
  const [focus, setFocus] = useState(value.start);
  const dialog = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(null);
  const titleId = useId();
  const moved = useRef(false);

  // Remember what opened the popover, and give focus back to it on close.
  useEffect(() => {
    opener.current = document.activeElement;
    grid.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus();
    return () => (opener.current as HTMLElement | null)?.focus?.();
  }, []);

  // Keyboard moves keep focus on the active day.
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    grid.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus();
  }, [focus]);

  const pick = (iso: string) => {
    if (picking === "start" || iso < range.start) {
      setRange({ start: iso, end: iso < range.end && picking === "end" ? range.end : iso });
      setPicking("end");
    } else {
      setRange({ start: range.start, end: iso });
      setPicking("start");
    }
    setFocus(iso);
  };

  const move = (to: string) => {
    moved.current = true;
    setFocus(clamp(to, min, max));
  };

  const onGridKey = (e: KeyboardEvent) => {
    const keys: Record<string, () => string> = {
      ArrowLeft: () => addDays(focus, -1),
      ArrowRight: () => addDays(focus, 1),
      ArrowUp: () => addDays(focus, -7),
      ArrowDown: () => addDays(focus, 7),
      PageUp: () => addMonths(focus, -1),
      PageDown: () => addMonths(focus, 1),
    };
    const k = keys[e.key];
    if (!k) return;
    e.preventDefault();
    move(k());
  };

  // Escape closes; Tab stays inside the popover.
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      onCancel();
      return;
    }
    if (e.key !== "Tab" || !dialog.current) return;
    const all = dialog.current.querySelectorAll<HTMLElement>('button:not([disabled]):not([tabindex="-1"]), input');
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

  const days = Math.round((toDate(range.end).getTime() - toDate(range.start).getTime()) / DAY) + 1;

  return (
    <div className={styles.scrim} onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <div ref={dialog} className={styles.popover} role="dialog" aria-modal="true" aria-labelledby={titleId} onKeyDown={onKey}>
        <div className={styles.head}>
          <div>
            <div id={titleId} className={styles.title}>
              {title}
            </div>
            <div className={styles.overline}>Pick a range</div>
          </div>
          <button type="button" className={styles.close} onClick={onCancel} aria-label="Close" />
        </div>
        <div className={styles.fields}>
          <label>
            Start
            <input
              type="date"
              value={range.start}
              min={min}
              max={range.end}
              onChange={(e) => {
                if (!e.target.value) return;
                setRange({ ...range, start: e.target.value });
                setFocus(e.target.value);
              }}
            />
          </label>
          <label>
            End
            <input
              type="date"
              value={range.end}
              min={range.start}
              max={max}
              onChange={(e) => {
                if (!e.target.value) return;
                setRange({ ...range, end: e.target.value });
                setFocus(e.target.value);
              }}
            />
          </label>
        </div>
        <div className={styles.monthRow}>
          <button type="button" className={styles.monthStep} onClick={() => setFocus(clamp(addMonths(focus, -1), min, max))} aria-label="Previous month">
            ‹
          </button>
          <div className={styles.month} aria-live="polite">
            {monthTitle(focus)}
          </div>
          <button type="button" className={styles.monthStep} onClick={() => setFocus(clamp(addMonths(focus, 1), min, max))} aria-label="Next month">
            ›
          </button>
        </div>
        <div ref={grid} className={styles.grid} role="grid" aria-label={monthTitle(focus)} onKeyDown={onGridKey}>
          {WEEKDAYS.map((d, i) => (
            <div key={i} className={styles.weekday} aria-hidden>
              {d}
            </div>
          ))}
          {monthCells(focus).map((iso, i) =>
            iso ? (
              <button
                key={iso}
                type="button"
                tabIndex={iso === focus ? 0 : -1}
                disabled={iso < min || iso > max}
                aria-label={long(iso)}
                aria-pressed={iso === range.start || iso === range.end}
                className={[
                  styles.day,
                  iso >= range.start && iso <= range.end && styles.inRange,
                  (iso === range.start || iso === range.end) && styles.edge,
                ]
                  .filter(Boolean)
                  .join(" ")}
                onClick={() => pick(iso)}
              >
                {Number(iso.slice(8))}
              </button>
            ) : (
              <div key={`blank-${i}`} />
            ),
          )}
        </div>
        <div className={styles.summary}>
          {short(range.start)} – {short(range.end)} · {days} {days === 1 ? "day" : "days"}
        </div>
        <div className={styles.actions}>
          <Button onClick={onCancel}>Cancel</Button>
          <Button variant="primary" onClick={() => onApply(range)}>
            Apply
          </Button>
        </div>
      </div>
    </div>
  );
}
