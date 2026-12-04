# Proposal

## Why

Chunk 3 of 8 for the Figma **7v2 prototype_product** redesign: the six Browse pages (frames 1.02–1.10). They already show the right data; 7v2 changes how they're laid out and read: titled HUD cards with the range in small mono caps and an info button, a banner when a period is selected, a "carried over from Overview" range on every drill-down page, and pickers on When you listen, New finds and Mainstream so you can move without going back.

## What Changes

- **Cards:** every chart and table sits in a `Card` with a title, a mono caps range line (e.g. `LAST 12 MONTHS`, `NOV 2025`) and an optional ⓘ help button. KPIs get the same range line.
- **Overview (1.02, 1.03, 1.04):** overline labels "Date range" and "Grain · how charts group your plays"; a "Narrowed to Nov 2025 — every chart shows only that month · × Show whole range" banner while a period is selected; "Last synced" in mono; section order and two-column rows as in Figma.
- **Detail pages (1.05–1.10):** "← Back", page ⓘ, "Date range · carried over from Overview" above the range chips, tables in cards with album-art thumbnails.
  - **Artist:** art tile beside the title; "N plays in the range · N all time · first played <date>".
  - **Genre:** Artists and Songs side by side.
  - **When you listen:** title "When You Listen", with **Day, Start and End pickers** (new) beside the range.
  - **New finds:** title "New artists · <month>", with **Start and End month pickers** (new).
  - **Mainstream:** title "Artists with <band> listeners", with **Last.fm listeners band chips** (new) to switch band in place.
- **Charts** (needs owner OK, see design): bars and lines in the Rain colour `#91B8EF`, the selected bar bright and others dimmed, Dusk `#B285BC` for the second genre line, mono axis labels.
- **Not in this chunk:** row checkboxes and the "Add N to playlist" bar (chunk 4, #99); the Song page (#98).

## Capabilities

### New Capabilities
- `browse-pages`: card anatomy, Back, carried-over range, and the narrowed banner shared by all Browse pages.

### Modified Capabilities
- `listening-slot`: Day / Start / End pickers; a slot can span more than one hour.
- `mainstream-artists`: switch band in place with chips; new title.
- `dashboard-overview`: the selected-period banner.

## Impact

- Code: `web/src/pages/{Overview,Artist,Genre,Slot,NewArtists,Mainstream}.tsx` + CSS, `web/src/components/ui.tsx` (`Card`), `web/src/charts/*`, `.streamlit/config.toml` + `dashboard/views/overview.py` chart constants if the chart colours change (constitution VI).
- API: `/api/slot` gains an optional `end_hour` (default `hour + 1`); the query lives in `rain_in_my_head.overview.slot_tracks` so both dashboards share it (constitution VI).
