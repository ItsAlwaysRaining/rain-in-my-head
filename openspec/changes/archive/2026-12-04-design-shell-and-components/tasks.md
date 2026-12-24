## 1. Tokens and fonts
- [x] 1.1 Replace `:root` in `web/src/theme.css` with the 7v2 Product tokens; keep old names as aliases
- [x] 1.2 Swap the Google Fonts link in `web/index.html` to Syne, Tilt Neon, Atkinson Hyperlegible Mono
- [x] 1.3 Mirror the colours in `.streamlit/config.toml`
- [x] 1.4 Contrast check of text/controls on page, card and raised; note results for the PR

## 2. Routes and redirects
- [x] 2.1 Update `SECTIONS`, `PAGE_KEYS` and breadcrumb labels in `web/src/routes.ts` for `/browse`, `/recipes`, `/dig-deep`, `/generate`
- [x] 2.2 Update `<Routes>` in `App.tsx`; add redirects from every old address (keep query strings)
- [x] 2.3 Fix internal links (`Link to="/dashboards…"`, `/analyst`, `/playlists`) across `web/src`
- [x] 2.4 `/generate` shows `ComingSoon` linking #99

## 3. Top bar
- [x] 3.1 Numbered labels, divider before About/Contact, active style with underline bar and `aria-current`
- [x] 3.2 Neon wordmark in Tilt Neon with the glow token; cloud logo in Rain
- [x] 3.3 Generate Playlist badge from `usePlaylistCount()` (0 → hidden), screen-reader text
- [x] 3.4 Owner link for whoever can open Visitors; short label at tablet width; Mobile menu kept

## 4. Shared components
- [x] 4.1 Buttons (primary, secondary, ghost, small add) in `components/ui.tsx`
- [x] 4.2 Restyle cards/banners, `Notice`, `PageHeader`, `Breadcrumbs`, filter chips, `DataTable`, `ComingSoon`
- [x] 4.3 Toast provider + `useToast()`
- [x] 4.4 Calendar popover with scrim, focus trap and keyboard grid; use it in `RangePicker`

## 5. Specs, docs and checks
- [x] 5.1 Update `openspec/specs/top-bar-menu` scenarios that named old sections; README Figma link to the 7v2 page
- [x] 5.2 `npm run build`, `npm test`, `uv run pytest`
- [x] 5.3 Screenshot at 1440px against the Figma frames (Overview, calendar, Generate); mobile menu items checked by script. 360px screenshots not possible in this browser: check by hand in review
- [x] 5.4 Schema map keeps its own generated palette (shared with Streamlit): moves to the new tokens in chunk 7
