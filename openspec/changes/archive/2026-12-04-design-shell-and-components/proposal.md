# Proposal

## Why

The Figma page **7v2 prototype_product** redesigns the whole site around a playlist-making flow: Browse → Recipes → Dig Deep → Generate Playlist. Every later page in that redesign depends on the new top bar, tokens and shared components, so they ship first, on their own, to keep each review small (chunk 1 of 8; issues #98–#102 track the features that don't exist yet).

## What Changes

- **Tokens:** `web/src/theme.css` takes the Figma "Product" variables: Syne (body, controls), Tilt Neon (logo, display, headings), Atkinson Hyperlegible Mono (numbers, code); neutral graphite surfaces (`#16181C` page, `#1C2026` card, `#252A31` raised); Rain `#91B8EF`, Dusk `#B285BC`, Error `#F2826B`, a pink neon-sign glow for the wordmark. Old token names stay as aliases so unconverted pages keep working. `.streamlit/config.toml` gets the same colours (constitution VI). Approved by the owner on 2026-12-04.
- **Top bar:** numbered primary sections `1 Browse`, `2 Recipes`, `3 Dig Deep`, `4 Generate Playlist` (with a track-count badge, hidden while the count is 0), a divider, then `About` and `Contact`. Active item: Rain colour, bold, underline bar. Visitors and AI leave the bar (Visitors moves to the owner's account menu; AI becomes a recipe in chunk 5).
- **BREAKING (URLs):** new addresses `/browse/*`, `/recipes`, `/dig-deep`, `/generate`. Every old address (`/dashboards/*`, `/playlists`, `/analyst`, `/ai`, plus the pre-redesign ones) redirects, keeping its query string.
- **Shared components** in `web/src/components/`: buttons (primary, secondary, ghost, small "+ Add"), cards and banners, filter chips, a Toast, and a Calendar popover with scrim. Restyled breadcrumbs, `PageHeader`, `Notice`, `DataTable`, `ComingSoon`.
- Pages keep their current layouts; they are restyled only through tokens. Page-by-page layouts come in chunks 2–8.

## Capabilities

### New Capabilities
- `product-components`: shared Toast and Calendar popover behaviour (announce, dismiss, keyboard, focus).

### Modified Capabilities
- `top-bar-menu`: new section list, order, numbering, badge, short labels, and where Visitors lives.
- `dashboard-shell`: old addresses redirect to the new sections.

## Impact

- Code: `web/src/theme.css`, `web/index.html` (fonts), `web/src/App.tsx` + `App.module.css`, `web/src/routes.ts`, `web/src/components/*`, `.streamlit/config.toml`, `README.md` (Figma link to the 7v2 page).
- No API, data or access-tier changes: `PAGE_KEYS` access keys stay the same, only the paths change.
- Figma: tokens already match 7v2, so no Figma edit is needed.
