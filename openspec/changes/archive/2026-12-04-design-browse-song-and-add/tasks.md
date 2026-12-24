## 1. In-app playlist
- [x] 1.1 `playlist.ts` store (localStorage, cross-tab), `usePlaylist()`, `usePlaylistCount()` real
- [x] 1.2 `Dialog` (same scrim and focus-trap pattern as Calendar, kept separate); `OverLimitDialog` (top 200 by plays / random 200)
- [x] 1.3 `AddBar` (scope text, count, disabled at 0) + toast after add

## 2. Browse tables
- [x] 2.1 DataTable `selectable` + `useSelection`; "N of M selected · Select all · Select none"
- [x] 2.2 Song tables: Artist, Genre songs, When you listen, Overview top tracks
- [x] 2.3 Artist tables: Genre artists, New finds, Mainstream via `/api/artists/top-songs` (+ access entry, tests)

## 3. Song page
- [x] 3.1 `song.py` `song_page()` + `top_songs_for_artists()`; `/api/song`; access entries; tests
- [x] 3.2 `pages/Song.tsx` (+ route, breadcrumb, PAGE_KEYS `/browse/song` → `artist`), song-name links in tables

## 4. Checks
- [x] 4.1 `npm run build`, `pytest tests`
- [x] 4.2 Browser: add from Artist → toast → badge; over-200 dialog both options + Cancel; Song page vs frame 1.12
