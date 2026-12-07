## 1. Server
- [x] 1.1 `config.db_path()` / `raw_dir()` with a per-request listener; replace every `DB_PATH` / `RAW_DIR` use
- [x] 1.2 `fetch(since=...)`; listener folders under `data/listeners/` (git-ignored)
- [x] 1.3 `/api/listeners` list, add (starts a pull job), update, remove; refused on the hosted site
- [x] 1.4 Tests: two fixture listeners give different Overview totals; cookie for an unknown listener falls back to You

## 2. Page
- [x] 2.1 Listeners tab (6.01) with progress bar and the list
- [x] 2.2 Header switcher "Listening as"; switching refreshes every page

## 3. Checks
- [x] 3.1 `pytest`, ruff, `npm run build`
- [x] 3.2 Browser vs 6.01; load a real second user for 1 year and switch — not done here: owner will load a real listener with their own credentials
