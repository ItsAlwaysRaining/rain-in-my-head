# Design

## Decisions
1. **Groups** come from each song's `source`, in the order first added. The section header is `<Area> › <source>`, where the area is Browse, Recipes or Dig Deep. Up to 3 songs show until "Show all N songs".
2. **Send** reuses `match_tracks` / `create_on_spotify`, with `ranked` = the songs in playlist order and `size` = their count. No reorder, so Spotify gets the playlist's order. Unmatched tracks come back as `misses`.
3. **Hosted:** `/api/playlists/send` stays refused by `hosted_guard` (it is under `REFUSED_PREFIXES` and not in `HOSTED_PLAYLIST_READS`). The page shows the locked dialog without calling it. Locally there is no login, so Send goes straight to the API.
4. **Name and Private/Public** are kept in localStorage beside the playlist, so they survive a reload.
5. **CSV**: `artist,track,plays,source`, built in the browser, named after the playlist.
6. **Spotify not connected (Mac):** the existing "Connect Spotify from the terminal" notice shows in the send bar, as on Recipes today.
