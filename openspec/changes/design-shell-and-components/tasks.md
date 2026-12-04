## 1. Tokens and fonts
- [ ] 1.1 Replace `:root` in `web/src/theme.css` with the 7v2 Product tokens; keep old names as aliases
- [ ] 1.2 Swap the Google Fonts link in `web/index.html` to Syne, Tilt Neon, Atkinson Hyperlegible Mono
- [ ] 1.3 Mirror the colours in `.streamlit/config.toml`
- [ ] 1.4 Contrast check of text/controls on page, card and raised; note results for the PR

## 2. Routes and redirects
- [ ] 2.1 Update `SECTIONS`, `PAGE_KEYS` and breadcrumb labels in `web/src/routes.ts` for `/browse`, `/recipes`, `/dig-deep`, `/generate`
- [ ] 2.2 Update `<Routes>` in `App.tsx`; add redirects from every old address (keep query strings)
- [ ] 2.3 Fix internal links (`Link to="/dashboards…"`, `/analyst`, `/playlists`) across `web/src`
- [ ] 2.4 `/generate` shows `ComingSoon` linking #99

## 3. Top bar
- [ ] 3.1 Numbered labels, divider before About/Contact, active style with underline bar and `aria-current`
- [ ] 3.2 Neon wordmark in Tilt Neon with the glow token; cloud logo in Rain
- [ ] 3.3 Generate Playlist badge from `usePlaylistCount()` (0 → hidden), screen-reader text
- [ ] 3.4 Owner link for whoever can open Visitors; short label at tablet width; Mobile menu kept

## 4. Shared components
- [ ] 4.1 Buttons (primary, secondary, ghost, small add) in `components/ui.tsx`
- [ ] 4.2 Restyle cards/banners, `Notice`, `PageHeader`, `Breadcrumbs`, filter chips, `DataTable`, `ComingSoon`
- [ ] 4.3 Toast provider + `useToast()`
- [ ] 4.4 Calendar popover with scrim, focus trap and keyboard grid; use it in `RangePicker`

## 5. Specs, docs and checks
- [ ] 5.1 Update `openspec/specs/top-bar-menu` scenarios that named old sections; README Figma link to the 7v2 page
- [ ] 5.2 `npm run build`, `npm test`, `uv run pytest`
- [ ] 5.3 Screenshot every route at 1440px and 360px against the Figma frames; fix drift
