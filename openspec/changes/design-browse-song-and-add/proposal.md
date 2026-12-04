# Proposal

## Why

Chunk 4 of 8 for the Figma **7v2 prototype_product** redesign. Every Browse frame ends with "Add N to playlist": the redesign's core idea is that you gather songs while you browse, then review and send them once from Generate Playlist. This chunk builds that in-app playlist and the Song page that the 7v2 Browse flow links to (#98, #99).

## What Changes

- **In-app playlist** (#99): a list of up to 200 songs kept in the browser (not sent to Spotify). The top bar's `4 Generate Playlist` badge shows its size (wired in chunk 1, now real).
- **Add from Browse** (frames 1.05–1.10): song tables get row checkboxes (all ticked by default), "N of M selected · Select all · Select none", and a bar under the card: "Add N songs to your in-app playlist: <scope>" / "In-app only · not sent to Spotify yet" / **Add N to playlist**. Pages: Artist songs, Genre songs, When you listen, Overview top tracks, Song.
- **Artist tables** (Genre artists, New finds, Mainstream): same checkboxes; adding takes each ticked artist's top songs in the range (up to 5 each).
- **Toast** (1.11): "Added 25 songs to your in-app playlist · Now 62 songs. Duplicates were skipped." with a "Generate Playlist →" link.
- **Over 200** (2.11): a dialog — "Your playlist has 162. Adding 50 would make 212." — Keep top 200 by total play count, or Keep a random 200; Cancel leaves the list unchanged.
- **Song page** (1.12, #98, new): `/browse/song?track=…` with header (art, "by <artist> · <album>", plays in range, first played), range chips, KPIs Plays (vs prior period), Rank (in its genre), Listening time (with per-play length), Plays per month, and "When you play it most" (top 3 day-and-hour slots). Song names in Browse tables link to it.

## Capabilities

### New Capabilities
- `in-app-playlist`: storing, adding, de-duplicating, the 200 cap, the badge and the toast.
- `song-page`: the Song page and its data.

### Modified Capabilities
_None_: Browse pages gain the add bar via `in-app-playlist`.

## Impact

- Web: `web/src/playlist.ts` (store), `components/AddBar.tsx`, `components/OverLimitDialog.tsx`, DataTable selection, `pages/Song.tsx`, Browse pages.
- API: `GET /api/song` and `GET /api/artists/top-songs`, from new shared functions in `src/rain_in_my_head/song.py` (constitution VI). Both unlocked by existing page keys (`artist`; `genre`/`new-artists`/`mainstream`), so no tier changes.
- Closes #98 and #99's Browse half (Generate Playlist review/send is chunk 6).
