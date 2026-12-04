## 1. Shared
- [ ] 1.1 `Card` `range` + `help` props; `rangeLabel()` in `format.ts`; KPI range line
- [ ] 1.2 Chart styling: Rain series, mono axis labels, dimmed unselected bars, new heatmap ramp (after owner OK); mirror in Streamlit (constitution VI)
- [ ] 1.3 Detail-page header: ← Back, title + ⓘ, summary line, "Date range · carried over from Overview"

## 2. Overview (1.02–1.04)
- [ ] 2.1 Overline labels, mono "Last synced", card range lines and help
- [ ] 2.2 Narrowed banner with × Show whole range
- [ ] 2.3 Section layout: KPIs, over-time, Top (tabs), When you listen + New artists row, Genres and mainstream-ness, Mainstream + Data quality row

## 3. Detail pages
- [ ] 3.1 Artist (1.05, 1.06): art tile header, plays-per-month card, Songs card table with thumbnails
- [ ] 3.2 Genre (1.07): share card; Artists and Songs cards side by side
- [ ] 3.3 When you listen (1.08): Day / Start / End pickers; `end_hour` in `slot_tracks` + API + test
- [ ] 3.4 New finds (1.09): title, Start / End month pickers
- [ ] 3.5 Mainstream (1.10): new title, Last.fm listeners chips

## 4. Checks
- [ ] 4.1 Python tests for `end_hour`; `npm run build`; `pytest tests`
- [ ] 4.2 Browser at 1440px against each frame; selected-period flow (1.03 → 1.06–1.09 variants)
