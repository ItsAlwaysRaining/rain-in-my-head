## 1. Browser Spotify client
- [x] 1.1 `spotify.ts`: PKCE login, callback, refresh, Disconnect; matching checked against the server's scores
- [x] 1.2 Search + match with cache and rate limit; create + add in batches

## 2. Pages
- [x] 2.1 Settings › Connect your Spotify (4.06), trusted only; top-bar Settings link
- [x] 2.2 Generate Playlist: not connected (4.05), send from the browser for trusted visitors

## 3. Checks
- [x] 3.1 `npm run build`, `pytest tests` (send still refused when hosted)
- [x] 3.2 Real send from a preview deploy with a trusted dev code and a test Spotify app — not done here: owner will test with real credentials in production
