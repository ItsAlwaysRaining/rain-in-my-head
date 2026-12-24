# guest-spotify Specification

## Purpose
TBD - created by archiving change guest-spotify. Update Purpose after archive.

## Requirements

### Requirement: Trusted visitors connect their own Spotify
On the hosted site, a trusted visitor SHALL be able to open Settings › Connect your Spotify. It SHALL show the steps to set up the Spotify developer API, the redirect URI with a Copy button, a Client ID field and **Log in to Spotify**. Logging in SHALL use Authorization Code with PKCE, with no client secret. Guests SHALL NOT see Settings.

#### Scenario: Connect
- **WHEN** a trusted visitor pastes their Client ID, logs in to Spotify and approves
- **THEN** they return to Settings, which says Spotify is connected, with Disconnect

### Requirement: Spotify login stays in the browser
The Spotify access and refresh tokens SHALL be kept only in that browser's storage and SHALL NOT be sent to the site's server or stored in Neon. **Disconnect** SHALL delete them. The page SHALL say "Your Spotify login stays in this browser. Disconnect any time."

#### Scenario: Disconnect
- **WHEN** the visitor presses Disconnect
- **THEN** the tokens are deleted and Generate Playlist shows "Connect your Spotify" again

### Requirement: Trusted visitors send from the browser
A connected trusted visitor's **Send to Spotify** SHALL search and create the playlist from the browser with their token, in playlist order, with the chosen name and visibility, and SHALL show the Sending, Sent and Send failed states. Matches SHALL be cached in the browser, and searches SHALL respect Spotify's rate limits.

#### Scenario: Send as a trusted visitor
- **WHEN** a connected trusted visitor sends 62 songs and 3 have no match
- **THEN** a playlist with 59 tracks is created on their own Spotify and the Sent dialog says 3 were skipped
