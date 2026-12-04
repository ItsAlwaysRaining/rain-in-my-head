# Design

## Decisions
1. **One page, `Recipes.tsx`** (renamed from `Playlists.tsx`): `?type` absent → hub; otherwise the recipe. Chips replace Tabs (Figma 7v2). Forms, defaults and `saved` per-type state are kept as they are.
2. **Layout:** a two-column grid (`minmax(280px, 380px) 1fr`), stacking under 900px; settings in a `Card title="<Recipe> settings" range="Recipe"`, results in `Card title="Results" range="Preview"`.
3. **Adding:** the preview API adds `songs: [{track_key, artist, track, plays}]` aligned with `rows` (from `p.rows`; `plays` from `plays`/`total_plays`/`slot_plays` when present, else 0). SQL rows have no key: the API looks up `track_key` by lower-cased artist and track, falling back to `"sql\t<artist>\t<track>"`.
4. **Selection** uses chunk 4's `useSelection`/`AddBar`; the DataTable keeps the recipe's own columns (lift, dates).
5. **Calendar:** Time slot Custom uses `CalendarPopover` (min/max from meta).
6. **Create on Spotify** stays below the add bar, unchanged, until chunk 6 moves sending to Generate Playlist; its specs change then.
