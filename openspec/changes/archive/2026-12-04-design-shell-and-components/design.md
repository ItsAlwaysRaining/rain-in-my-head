# Design

## Context
Chunk 1 of the 7v2 redesign (Figma file 1rbbEne7pW8oA2JCNmjhrm, page 770:2; components board 778:154). The React app (`web/src`) already has a token file, a top bar driven by `routes.ts`, breadcrumbs, a `RangePicker` and a `ComingSoon` placeholder. Later chunks restyle each page; this one changes what every page shares.

## Goals / Non-Goals
- **Goals:** match the 7v2 tokens, nav and shared components; move to the new addresses with redirects; leave every page working.
- **Non-goals:** new page layouts (chunks 2–8); the add-to-playlist list itself (#99), so the badge reads a count that is 0 for now; Settings and Owner pages (chunk 8).

## Decisions
1. **Tokens by alias, not rename.** New names follow Figma (`--card`, `--raised`, `--rain`, `--dusk`, `--error`, `--neon-glow`, `--font-display`, `--font-mono`), and old names (`--surface`, `--surface-raised`, `--coral`, `--display`, `--mono`, `--night*`, `--bolt*`) point at the nearest new token. Chunks 2–8 drop the aliases as they convert pages. *Alternative:* rename everything now, but that touches every page CSS file and defeats small reviews.
2. **Fonts from Google Fonts**, same as today: Syne 400/600/700/800, Tilt Neon, Atkinson Hyperlegible Mono 500/800. Check Tilt Neon's legibility (I/l/1, 0/O) in the wordmark and headings only; it is never used for body text or data.
3. **Paths.** `/browse` (Overview), `/browse/{new-finds,genre,artist,when-you-listen,mainstream}`, `/recipes` (current Playlist Generator page until chunk 5), `/dig-deep` (current Analyst), `/generate` (ComingSoon for #99/#102 until chunk 6). `PAGE_KEYS` keeps the same access keys, so `access.py` and the API don't change. Redirects use the existing `Redirect` component.
4. **Badge count** comes from a tiny `usePlaylistCount()` hook returning 0 for now; #99 will back it with the real list.
5. **Toast** is a context provider in `App.tsx` with `useToast()`; one live region. **Calendar popover** wraps today's `RangePicker` custom-range dialog so Overview/Genre keep their behaviour; it gains the scrim, focus trap and keyboard grid.
6. **Visitors** leaves the bar; an `Owner` link after Contact shows only when `auth.can("visitors")`. This is a deliberate exception to "every section shown to everyone": the owner-only page was never useful to visitors.

## Risks / Trade-offs
- Mixed look while chunks 2–8 are pending: aliases make old pages pick up the new colours and fonts, so the risk is spacing, not broken colours. → Check every route by screenshot at 1440 and 360px.
- Syne is wide; long labels may wrap at tablet widths. → Short label "4 Generate" at 801–1100px.
- Contrast: check Secondary `#A5ABB4` on Card `#1C2026` (≈7.6:1) and Rain on Card; record results in the PR.

## Migration Plan
Redirects ship with the new paths, so bookmarks keep working. Rollback = revert the PR.
