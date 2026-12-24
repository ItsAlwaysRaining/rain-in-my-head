# Listeners: load another Last.fm user and switch between them (chunk 8c)

Created: 2026-12-07 · Last updated: 2026-12-07 (risk mitigation as built)

## Why
Frame 7v2 6.01 lets the owner load another Last.fm user's history (a friend, a partner) and then see every page with that person's data through a listener switcher in the header. Today the app has one database, set once at start-up (`config.DB_PATH`, read in about 44 places).

## What changes
- **Listeners tab** (Settings, owner's Mac only), as in 6.01:
  - Last.fm username, display name, and a choice of **Pull the last 1 year** (default) or **Full listening history** (can take hours).
  - **Start pulling** runs the fetch and build as a background job (the 8b job runner), with a "Pulling scrobbles 3,200 / 9,800" progress bar.
  - A list of loaded listeners with **Update** and **Remove** (Remove deletes that listener's folder after a confirm).
- **Storage:** each listener gets `data/listeners/<lastfm-name>/` with its own `raw/` and `listening.db`. The folder is git-ignored: other people's plays are never committed, published to `public.db`, or sent to the hosted site. Tag lookups (`data/cache/`) stay shared, since they are about songs, not people.
- **Header switcher:** once a second listener exists, the header shows "Listening as: You ▾". Picking someone sets a `listener` cookie; every page then reads that listener's database. "You" is the current database, unchanged.
- **How the server switches:** `config.DB_PATH` and `config.RAW_DIR` become `config.db_path()` and `config.raw_dir()`, which read the listener chosen for this request (a context variable set by a middleware from the cookie). The 44 call sites change mechanically; caches already key on the database path or file time.
- **Fetch "since":** `fetch()` takes an optional start time, so "last 1 year" doesn't backfill from the account's start.

## Not in this change
- Listeners on the hosted site (refused, like the other owner tabs).
- Spotify per listener: playlists still go to your Spotify.
- Comparing two listeners on one page.

## Risks
- A missed `DB_PATH` call site would show your data under someone else's name. Mitigation: `config.DB_PATH` stays as You (the CLI uses it), but a test fails if `api.py` reads it or `RAW_DIR` directly, plus a test that loads two fixture listeners and checks Overview totals differ.
- Privacy: the other person's history sits on your Mac. The tab says so, and Remove deletes it.

## Impact
- `config.py`, every module reading the path, `fetch.py`, `api.py` (middleware, `/api/listeners` list/add/update/remove), `.gitignore`.
- Web: `Listeners.tsx`, the header switcher in `App.tsx`, Settings tab order Spotify API, Last.fm API, Load your data, Listeners, Visitors.
- Time: about one day (6–8 hours), most of it the path change and its tests.
