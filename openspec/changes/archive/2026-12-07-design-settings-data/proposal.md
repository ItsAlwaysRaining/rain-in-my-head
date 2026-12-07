# Settings: Last.fm API and Load your data (chunk 8b)

Created: 2026-12-07 · Last updated: 2026-12-07

## Why
Settings (7v2 6.01–6.02) has five tabs. Spotify API and Visitors exist (8a). Last.fm API and Load your data have no frame yet; today the owner runs `fetch`, `build` and `enrich` in the terminal and edits `.env` by hand. Listeners (6.01) loads another person's history and adds a listener switcher that changes every page: that is a data-model change, so it gets its own proposal (8c).

## What changes
- **Last.fm API tab** (owner's Mac only): shows whether `LASTFM_API_KEY` and `LASTFM_USER` are set (the user name is shown, the key never is), a **Check connection** button that makes one Last.fm call and reports OK or the error, and how to set the values in `.env`. No key is typed into the page or written by it.
- **Load your data tab** (owner's Mac only): the last scrobble and last sync time, and three buttons that run the existing CLI steps in the background: **Fetch new scrobbles**, **Rebuild database**, **Enrich tags**. One job at a time; a progress line and the last 20 log lines; the result when it ends. Pages refresh their data when a job finishes.
- Both tabs are refused on the hosted site (added to `REFUSED_PREFIXES`), like `/api/visitors`.
- Settings tab order follows the frame: Spotify API, Last.fm API, Load your data, Visitors (Listeners comes in 8c).

## Not in this change
- Listeners and the header switcher (8c, needs its own proposal and approval).
- Entering or storing keys from the browser.
- Anything on the hosted site.

## Impact
- `api.py`: `GET /api/lastfm/status`, `POST /api/lastfm/check`, `POST /api/data/jobs` (`fetch`, `build`, `enrich`), `GET /api/data/jobs/current`.
- A small job runner (one background thread, in memory) calling the same functions as the CLI.
- `web/src/pages/Settings.tsx` gets two tabs; new `LastfmSettings.tsx` and `LoadData.tsx`.
- Tests for the endpoints, the hosted refusal, and one-job-at-a-time.
- Time: about 3–4 hours.
