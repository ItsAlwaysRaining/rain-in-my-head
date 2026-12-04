# Design

## Decisions
1. **Store:** `web/src/playlist.ts` keeps `{ track_key, name, artist, artist_key, thumb, plays, source }[]` in `localStorage` (`rimh.playlist.v1`), exposed through `useSyncExternalStore` so the badge, add bars and (chunk 6) Generate Playlist share one source, across tabs via the `storage` event. `usePlaylistCount()` from chunk 1 reads it. No server state: nothing is stored about visitors (constitution VII).
2. **Selection in `DataTable`:** optional `selectable` prop with a stable `rowKey`; selection state lives in the page via a small `useSelection(rows)` hook (all ticked by default; reset when the rows change).
3. **Artist rows** call `GET /api/artists/top-songs?artist_keys=a,b&start&end&per_artist=5`, backed by `song.top_songs_for_artists()` (one query). Unlocked by `genre`, `new-artists`, `mainstream` (any one).
4. **Song data:** `song.song_page(db, track_key, start, end)` returns header, KPIs (plays + prior-period delta, rank within the artist's top Last.fm tag using the Genre page's tagging, listening time from known duration else 3.5 min as Overview does), monthly plays, and top 3 slots via `overview.slot`-style grouping. `GET /api/song` takes `track`, `preset`, `start`, `end` like `/api/artist`.
5. **Over-limit dialog** reuses the Calendar popover's scrim/focus-trap pattern (extract a small `Dialog` from `Calendar.tsx`). Random choice uses `crypto.getRandomValues` shuffle.
6. **Song links:** song name cells render a link to the Song page (keeps row click for the existing artist navigation).

## Risks
- `localStorage` is per browser: playlists don't follow you between devices. Fine for "in-app only".
- Song rank depends on tags; untagged artists show "Rank —".
