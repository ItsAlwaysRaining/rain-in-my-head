// Text formatting shared by the pages. Dates arrive as local "YYYY-MM-DD" strings and are formatted
// without going through Date, so time zones can't shift them. Labels match the Streamlit captions.
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-03-01" -> "01 Mar 2026" */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${d} ${MONTHS[Number(m) - 1]} ${y}`;
}

/** "2025-01-11T01:50:09" -> "11 Jan 2025" (Streamlit's "D MMM YYYY": no leading zero) */
export function formatDayMonthYear(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${Number(d)} ${MONTHS[Number(m) - 1]} ${y}`;
}

/** "2026-10-12T17:11:10" -> "12 Oct 2026 17:11" */
export function formatDateTime(iso: string): string {
  return `${formatDate(iso)} ${iso.slice(11, 16)}`;
}

/** 12345.6 -> "12,346" */
export const formatCount = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 0 }).format;

export const percent = (x: number) => `${Math.round(x * 100)}%`;

/** "month" -> "Month" */
export const capitalize = (s: string) => s[0].toUpperCase() + s.slice(1);

/** 4320 -> "1h 12m", 95 -> "1m", 40 -> "40s" (time on site is an estimate, so no finer than this) */
export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours) return `${hours}h ${String(minutes).padStart(2, "0")}m`;
  return minutes ? `${minutes}m` : `${seconds}s`;
}

const PRESET_LABELS = { last30: "Last 30 days", last12m: "Last 12 months", ytd: "This year", all: "All time" } as const;
const MONTH_END = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();

/**
 * The range a card covers, for its small-caps line (Figma 7v2): a preset's name, one whole month as
 * "Nov 2025", one day as "3 Nov 2025", otherwise "3 Nov – 16 Nov 2025". CSS sets the capitals.
 */
export function rangeLabel(r: { preset?: string; start?: string | null; end?: string | null }): string {
  if (r.preset && r.preset !== "custom" && r.preset in PRESET_LABELS) return PRESET_LABELS[r.preset as keyof typeof PRESET_LABELS];
  if (!r.start || !r.end) return "";
  const [sy, sm, sd] = r.start.slice(0, 10).split("-").map(Number);
  const [ey, em, ed] = r.end.slice(0, 10).split("-").map(Number);
  if (sy === ey && sm === em && sd === 1 && ed === MONTH_END(ey, em)) return `${MONTHS[sm - 1]} ${sy}`;
  if (r.start.slice(0, 10) === r.end.slice(0, 10)) return formatDayMonthYear(r.start);
  const left = sy === ey ? `${sd} ${MONTHS[sm - 1]}` : formatDayMonthYear(r.start);
  return `${left} – ${formatDayMonthYear(r.end)}`;
}
