# Design

## Decisions
1. **PKCE in the browser.** The visitor's own Client ID and the code verifier are kept in `sessionStorage` until the callback, and the tokens in `localStorage` (`rimh.spotify.v1`). The redirect URI is `${location.origin}/settings/spotify`.
2. **Who can connect:** visitors with the trusted tier (from `/api/me`). Guests see 4.04. The server never sees Spotify tokens, so this is a UI rule; the risk is only to the visitor's own account.
3. **Matching** mirrors `match_tracks`: search `track:"<name>" artist:"<artist>"`, take the best match, and cache `track_key → uri` in `localStorage`. It's rate-limited to about 5 requests a second, and on a 429 it waits for `Retry-After`.
4. **Create:** `POST /me/playlists`, then add the tracks in batches of 100, in playlist order.
5. **Owner's Mac** is unchanged (server send, 6a).
6. **CSP / CORS:** `api.spotify.com` and `accounts.spotify.com` must be allowed by the site's CSP, if one is set (checked during apply).

## Open questions for the owner
- Is the Settings page only for Spotify, or should it be the home of other settings later? (Proposed: `/settings` with Spotify as its first section.)
