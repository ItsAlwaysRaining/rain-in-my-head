## MODIFIED Requirements

### Requirement: Creating a playlist is refused on the hosted site
On the hosted site every other `/api/playlists*` route SHALL stay refused with 403 `refused` and the message "This DJ doesn't take requests.", for everyone including trusted visitors. This includes `POST /api/playlists/send` and `GET /api/playlists/spotify`, and any playlist route added later. No Spotify credential is used or needed.

#### Scenario: Create is refused
- **WHEN** a trusted visitor calls `POST /api/playlists/send`
- **THEN** the API answers 403 `{"error": "refused", "message": "This DJ doesn't take requests."}` and nothing is written

#### Scenario: A new route stays closed
- **WHEN** a route is later added under `/api/playlists/` and not listed as read-only
- **THEN** the hosted site refuses it

## REMOVED Requirements

### Requirement: The hosted form says why Create is off
**Reason**: Recipes no longer have Create on Spotify; sending moved to Generate Playlist, whose locked dialog replaces this notice.
**Migration**: See `generate-playlist` "Sending is locked on the hosted site".
