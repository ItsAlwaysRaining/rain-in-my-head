## 1. Shared
- [x] 1.1 `Card` `range` + `help` props; `rangeLabel()` in `format.ts`; KPI range line
- [x] 1.2 Chart styling: Rain series, mono axis labels, dimmed unselected bars, new heatmap ramp (approved); mirror in Streamlit (constitution VI)
- [x] 1.3 Detail-page header: ← Back, title + ⓘ, summary line, "Date range · carried over from Overview"

## 2. Overview (1.02–1.04)
- [x] 2.1 Overline labels, mono "Last synced", card range lines and help
- [x] 2.2 Narrowed banner with × Show whole range
- [x] 2.3 Section layout: KPIs, over-time, Top (tabs), When you listen + New artists row, Genres and mainstream-ness, Mainstream + Data quality row

## 3. Detail pages
- [x] 3.1 Artist (1.05, 1.06): art tile header, plays-per-month card, Songs card table with thumbnails
- [x] 3.2 Genre (1.07): share card; Artists and Songs cards side by side
- [x] 3.3 When you listen (1.08): Day / Start / End pickers; `end_hour` in `slot_tracks` + API + test
- [x] 3.4 New finds (1.09): title and card; the API is single-month, so the Month picker stays and month spans + range chips moved to #106
- [x] 3.5 Mainstream (1.10): new title, Last.fm listeners chips (range chips: #106)

## 4. Checks
- [x] 4.1 Python tests for `end_hour`; `npm run build`; `pytest tests`
- [x] 4.2 Browser at 1440px against each frame; selected-period flow (1.03 → 1.06–1.09 variants)
