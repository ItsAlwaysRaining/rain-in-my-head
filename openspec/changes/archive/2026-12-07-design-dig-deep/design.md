# Design

## Decisions
1. **Time limit:** `conn.set_progress_handler` aborts after 10 s, raising `QueryTimeout`. Examples get the same limit.
2. **Error kinds** come from SQLite's messages:
   - `near "X": syntax error` → `syntax`, with the line found by locating X in the SQL.
   - `no such column: X` → `unknown_column`, where X is the column.
   - A `SELECT` with column references and no `FROM`, which reports `no such column` → `missing_from`.
   - `interrupted` → `timeout`.
3. **Songs** reuse `preview_sql` (artist and track, any case), with `artist_name` / `track_name` added as aliases, and `_preview_songs`.
4. **Schema list** reads `/api/schema` (tables and views with their columns). Views are listed after tables.
