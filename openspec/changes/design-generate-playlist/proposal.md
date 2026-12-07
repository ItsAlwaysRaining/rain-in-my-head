# Proposal

## Why

Chunk 6a of the Figma **7v2 prototype_product** redesign: Generate Playlist (frames 4.01–4.04, 4.07–4.10, 4.02b). Songs gathered from Browse and Recipes need one place to review them and send them to Spotify. Today the page is a Coming soon card (#99) and each recipe still sends on its own.

Per-guest Spotify (frames 4.05, 4.06 and the Settings page) is **chunk 6b**, a separate proposal: it stores tokens in Neon and changes `infra/`.

## What Changes

- **Generate Playlist** (`/generate`) shows the in-app playlist:
  - **Empty** (4.01): "Your playlist is empty" with **Start in Browse** and **Try a recipe**.
  - **Review and remove** (4.02): title "Your playlist · N of 200", the playlist name (default "Rain in My Head mix"), Private / Public, **Clear all** (with a confirm, 4.02b), songs grouped by where they came from, "Remove all from this source", per-song **Remove**, and "Show all N songs" for groups over 3.
  - The duplicates note from chunk 5 stays.
  - **Download song list (CSV)** for anyone.
  - **Send to Spotify**: on the owner's Mac, it matches and creates the playlist with the existing code, showing **Sending** (4.08), **Sent** with "Open in Spotify" and "Show skipped tracks" (4.09), or **Send failed** with "Try again" (4.10). On the hosted site, it opens the **locked** dialog (4.04): sending needs an invite code; Close, Download song list (CSV), Log in with invite code.
- **API:** `POST /api/playlists/send` takes `{name, public, songs: [{track_key, artist, name}]}` and streams progress like Create. It is under `/api/playlists`, so the hosted site refuses it, as now.
- **Recipes:** "Create on Spotify" is removed from every recipe, and `POST /api/playlists/create` with it. Sending happens only from Generate Playlist.
- Each song's group label (`source`) is already saved when it is added.

## Capabilities

### New Capabilities
- `generate-playlist`: review, remove, clear, CSV, send, and the sending states.

### Modified Capabilities
- `hosted-playlist-preview`: the refused route is `send`, not `create`; the Recipes Create button and its hosted notice go.
- `sql-playlist`: SQL rows are sent from Generate Playlist like any other songs.
- `recipes`: no Create on Spotify under the cards.

## Impact

- `web/src/pages/Generate.tsx` (new; replaces the placeholder), its CSS; `web/src/pages/Recipes.tsx` (Create removed); `web/src/api.ts`.
- `src/rain_in_my_head/api.py` (`/send` added, `/create` removed); `playlist.py` reused; tests.
