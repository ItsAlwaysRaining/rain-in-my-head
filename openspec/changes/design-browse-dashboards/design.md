# Design

## Context
All six Browse pages exist with their data, charts (Vega-Lite via `charts/*`) and filters. Chunk 1 gave them the new tokens. This chunk changes layout and chart styling, and adds three pickers.

## Decisions
1. **`Card` grows `range` and `help` props** (`components/ui.tsx`). Range text comes from the API's resolved range (`data.range.preset` → "LAST 12 MONTHS", custom → "NOV 2025" or "3 NOV – 16 NOV 2025"), one helper `rangeLabel()` in `format.ts`. Help is a small popover button reusing Kpi's existing help text pattern.
2. **Chart colours (needs owner OK before apply):** Figma 7v2 draws every single-series chart in Rain `#91B8EF`, selected bar Rain bright, unselected bars `#334865` (Rain muted), heatmap ramp from `#1C2026` to `#B1D2FF`, genre lines Rain / Dusk / white dashed. Today's chart steps (`#05A0CF` etc.) were chosen for colour-blind separation on the old navy page. Plan: switch single-series charts to Rain (contrast ≥3:1 on `#0C0E12` card ✔), keep a checked 6-step genre palette starting Rain, Dusk, then the existing moss/ember/plum steps re-checked for ≥3:1 on the card. Constitution VI: mirror in `.streamlit/config.toml` and `dashboard/views/overview.py`.
3. **Slot range:** `slot_tracks(day, hour, end_hour=None, …)` in `src/rain_in_my_head/overview.py`; API passes `end_hour`; heatmap links unchanged (one hour). Pickers are native `<select>`s styled as 7v2 dropdowns (accessible for free).
4. **New finds pickers:** Start/End month `<select>`s from the data's month list; the existing month list query covers it; one-month selection keeps today's URL (`month=`), a span adds `start_month`/`end_month`. If the API only does single months, the span is a follow-up issue and the pickers ship as a single Month picker.
5. **Mainstream chips** reuse `ChipGroup` with the five band labels; changing updates `?bucket=`.
6. **Overview banner** uses `Notice` (info) with a ghost button; the existing "clear selection" handler.
7. Layout follows Figma at 1440: two-column rows become one column under 900px.

## Risks / Trade-offs
- Chart colour change touches both dashboards; done in one commit so it's easy to revert.
- Albums in tables need art URLs; rows without art show the Raised placeholder square (as Figma).
