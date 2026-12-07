# Proposal

## Why

Chunk 8a of the Figma **7v2 prototype_product** redesign: Log in (5.01), Not found (5.04) and the Settings page (6.01–6.02) with its tabs. The owner's Visitors page and the trusted visitor's Spotify connection move under one Settings link, as in 7v2.

Listeners (loading another person's Last.fm history), the Last.fm API tab and Load your data are **chunk 8b**, a separate proposal: they change the data model (constitution I).

## What Changes

- **Log in** (5.01): a "Log in · Invite only" card, the lede "Enter your invite code. Trusted codes unlock Send to Spotify.", and "Codes look like xxxx-xxxx-xxxx-xxxx." under the field. The privacy note stays. Figma's "Your name" field is left out: the owner names each code with `viewer add`, and a visitor-typed name would be stored against them for no use.
- **Not found** (5.04): the umbrella drawing, "Not found", "404 · this page got washed away.", **Go home** and **Open Browse**.
- **Settings** (6.01–6.02): `/settings/<tab>` with chips **Spotify API** and **Visitors**.
  - Spotify API is chunk 6b's Connect your Spotify. On the owner's Mac it says Spotify is connected from the terminal.
  - Visitors is today's Visitors page, owner only.
  - The lede: "Listeners and Visitors are owner only. Settings shows in the menu only after logging in as trusted or owner."
- **Top bar:** one **Settings** link for trusted visitors and the owner. It replaces **Owner**.
- **Addresses:** `/settings/spotify`, `/settings/visitors`. `/owner/visitors` and `/visitors` redirect.

## Capabilities

### New Capabilities
- `account-pages`: Log in layout, Not found, Settings tabs.

## Impact

- `web/src/pages/Login.tsx`, `NotFound.tsx` (new, out of `App.tsx`), `Settings.tsx` (new tabs shell), `SpotifySettings.tsx`, `Visitors.tsx`, `routes.ts`, `App.tsx`, CSS.
- No API change.
