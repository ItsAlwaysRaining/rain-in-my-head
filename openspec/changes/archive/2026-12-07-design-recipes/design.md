# Design

## Decisions
1. **One page, `Recipes.tsx`** (renamed from `Playlists.tsx`): `?type` absent → hub; otherwise the recipe. Chips replace Tabs (Figma 7v2). Forms, defaults and `saved` per-type state are kept as they are.
2. **Layout:** a two-column grid (`minmax(280px, 380px) 1fr`), stacking under 900px; settings in a `Card title="<Recipe> settings" range="Recipe"`, results in `Card title="Results" range="Preview"`.
3. **Adding:** the preview API adds `songs: [{track_key, name, artist, plays}]` aligned with `rows`. `plays` is the recipe's own count: `slot_plays`, `year_plays` (Discovery) or the binge's `plays`. SQL rows get `track_key` from the same normalisation the build uses, and all-time plays looked up by that key (0 if never scrobbled).
4. **Selection** uses chunk 4's `useSelection`/`AddBar`; the DataTable keeps the recipe's own columns (lift, dates).
5. **Calendar:** Time slot Custom uses `CalendarPopover` (min/max from meta).
6. **Create on Spotify** stays below the add bar, unchanged, until chunk 6 moves sending to Generate Playlist; its specs change then.
