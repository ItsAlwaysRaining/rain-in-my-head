# Proposal

## Why

Chunk 7 of 8 for the Figma **7v2 prototype_product** redesign: Dig Deep (frames 3.01–3.06, 3.01b), the renamed Analyst. In 7v2, SQL results can go into the in-app playlist like any Browse table, and SQL errors are explained in plain words.

## What Changes

- **Layout** (3.01): title "Dig Deep", lede "Explore your listening with SQL.", a **Database schema · Read only** card on the left listing each table and its columns, a **Write SQL** card on the right with example chips, the editor, **Run query** and **Clear**, and a **Results** card under both.
- **Schema** (3.01b): the compact list is the default. The draggable map moves to its own **Schema map** card under the schema and Write SQL cards. It starts collapsed, and its header has a chevron and opens it when clicked (owner request, 2026-12-07).
- **Results:** "N rows · S s", row checkboxes, and the chunk 4 add bar ("Add N songs to your in-app playlist: this query") when the result has artist and track columns (any case; `artist_name` / `track_name` also count). Without them, the results still show and a note says "Add artist_name and track_name to SELECT so songs can go in your playlist." (3.04). "Use in Recipes" stays.
- **Errors in plain words**, in the Results card, with the editor outlined and a one-line hint under it:
  - **Syntax error** (3.02): "Check line N for a missing comma or a typo".
  - **Query timeout** (3.03): the query took more than 10 seconds.
  - **Unknown column** (3.05): names the column.
  - **Missing FROM** (3.06).
  - Anything else shows the database's message.
- **Hosted:** chips pick a pre-defined query, and the editor shows its SQL read-only, as now.
- **API:** `/api/sql` adds `seconds` and, when artist and track columns exist, `songs` (same shape as the recipes' preview). Queries stop after 10 seconds. Each error gets a `kind` (`syntax`, `timeout`, `unknown_column`, `missing_from`, `other`) and, for syntax errors, a `line`.

## Capabilities

### New Capabilities
- `dig-deep`: layout, schema list, add to playlist, error kinds, time limit.

## Impact

- `web/src/pages/Analyst.tsx` → `DigDeep.tsx`, `Sql.tsx`, `Schema.tsx` (list + map), CSS; `web/src/api.ts`.
- `src/rain_in_my_head/sql_examples.py` (time limit), `api.py` (`seconds`, `songs`, error kinds); tests.
