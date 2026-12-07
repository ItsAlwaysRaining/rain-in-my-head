## 1. Server
- [x] 1.1 `/api/lastfm/status` and `/api/lastfm/check` (key never returned)
- [x] 1.2 Job runner and `/api/data/jobs` for fetch, build, enrich; one job at a time (409 if busy)
- [x] 1.3 Refuse both on the hosted site; tests

## 2. Page
- [x] 2.1 Last.fm API tab
- [x] 2.2 Load your data tab with progress, log lines and result; refresh queries when a job ends
- [x] 2.3 Tab order: Spotify API, Last.fm API, Load your data, Visitors

## 3. Checks
- [x] 3.1 `pytest`, ruff, `npm run build`
- [x] 3.2 Browser: run Fetch new scrobbles on your Mac and watch it finish — not done here: owner will run it in production with real credentials
