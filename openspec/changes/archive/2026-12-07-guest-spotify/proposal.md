# Proposal

## Why

Chunk 6b of the Figma **7v2 prototype_product** redesign (frames 4.05, 4.06, and the Settings link in the top bar). Today nobody can send a playlist to Spotify from the hosted site. Trusted guests should be able to send the in-app playlist to **their own** Spotify, using their own free Spotify developer app, without the owner's account or any shared credential.

## What Changes

- **Settings › Connect your Spotify** (`/settings/spotify`, 4.06), for trusted visitors only. It has the steps to create a Spotify app, the redirect URI to copy (`<site>/settings/spotify`), a Client ID field and **Log in to Spotify**.
- **The browser talks to Spotify directly** with Authorization Code + PKCE, which needs no client secret. The access token and refresh token stay in that browser's storage and are never sent to the site's server. **Disconnect** forgets them. (Figma 4.06 says "We store only an encrypted refresh token"; that line changes to "Your Spotify login stays in this browser. Disconnect any time.")
- **Generate Playlist:**
  - A trusted visitor who isn't connected sees "Connect your Spotify" (4.05) with a link to Settings.
  - Once connected, Send to Spotify matches and creates the playlist from the browser, with the same Sending, Sent and Send failed states as 6a. Matches are cached in the browser so a resend doesn't search again.
  - Guests keep the invite-code dialog (4.04).
- **Top bar:** Settings appears for trusted visitors.
- **Server:** no new routes, no Neon tables, no new secrets, no `infra/` change. `/api/playlists/send` stays refused on the hosted site. On the owner's Mac, Send keeps using the server and `data/.spotify_token.json`, as in 6a.

## Alternative considered

Store an encrypted refresh token per visitor in Neon and send from the server (what 4.06 describes). Not chosen because:
- It needs a new secret (an encryption key in Vercel and `infra/`) and a new Neon table.
- It needs a crypto dependency (constitution IV).
- It puts other people's Spotify credentials in the owner's care (constitution VII).
- A send matches up to 200 tracks, which can outlast a Vercel Hobby function's time limit.

## Capabilities

### New Capabilities
- `guest-spotify`: Settings › Connect your Spotify, PKCE in the browser, Disconnect, sending from the browser.

### Modified Capabilities
- `generate-playlist`: on the hosted site, trusted visitors send from the browser; guests still see the locked dialog.
- `hosted-playlist-preview`: the hosted server still sends nothing; the requirement now says so.

## Impact

- New: `web/src/spotify.ts` (PKCE, token refresh, search, create), `web/src/pages/SpotifySettings.tsx`.
- Changed: `web/src/pages/Generate.tsx`, `web/src/routes.ts`, `web/src/App.tsx`.
- No backend change beyond tests that `/api/playlists/send` stays refused.
- Security: a browser holding a token is as exposed as any Spotify web app. Scopes are limited to `playlist-modify-private playlist-modify-public`.
