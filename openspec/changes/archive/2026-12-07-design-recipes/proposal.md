# Proposal

## Why

Chunk 5 of 8 for the Figma **7v2 prototype_product** redesign: Recipes (frames 2.01–2.11), the renamed Playlist Generator. In 7v2 every recipe ends in "Add to playlist" (the in-app playlist from chunk 4) instead of going straight to Spotify, and each recipe is a settings card beside a results card.

## What Changes

- **Recipes hub** (2.01, `/recipes`): title "Recipes", "Ready-made ways to pick songs. Every recipe ends in “Add to playlist”.", recipe chips (Time slot, Discovery, Binge, AI, SQL) and a card per recipe with a one-line description and "Open →".
- **Recipe pages** (2.02–2.08, `/recipes?type=slot|discoveries|binges|ai|sql`): "<Recipe> settings" card (left) with the existing controls restyled as 7v2 chips, sliders and dropdowns; "Results · preview" card (right) with row checkboxes, "N of M selected", the recipe's caption, and the add bar under both: "Add 50 songs to your in-app playlist: Friday 17:00–19:00".
- **States:** Loading (2.09) shows the drop loader inside the Results card; No results (2.10) shows "No songs match these filters" with **Reset filters**; Over 200 (2.11) uses chunk 4's dialog.
- **Time slot calendar** (2.03): Custom dates open the chunk 1 Calendar popover instead of two date inputs.
- **AI** (2.06–2.08): stays the Coming soon card linking #32, now inside the Recipes AI tab.
- **Kept for now:** "Create on Spotify" stays under the results until Generate Playlist (chunk 6) takes over sending, so the umbrella branch never loses the ability to send.
- **Duplicates:** the add toast says how many duplicate songs were skipped, on every page; Generate Playlist has a note that each song is in the playlist once.
- **API:** `/api/playlists/preview` also returns `songs` (track key, artist, track, plays) for the rows shown, so they can be added.

## Capabilities

### New Capabilities
- `recipes`: hub, recipe layout, add-to-playlist, loading / no-results states.

### Modified Capabilities
- `in-app-playlist`: the toast counts skipped duplicates; Generate Playlist explains them.
- `ai-page`: AI is a Recipes tab, not a top-bar page (the top bar changed in chunk 1).

## Impact

- `web/src/pages/Playlists.tsx` (→ Recipes), its CSS, `components/Form.tsx` styles; `src/rain_in_my_head/api.py` preview response; tests.
