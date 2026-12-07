## MODIFIED Requirements

### Requirement: Creating a playlist is refused on the hosted site
On the hosted site every other `/api/playlists*` route SHALL stay refused with 403 `refused` and the message "This DJ doesn't take requests.", for everyone including trusted visitors. This includes `POST /api/playlists/send` and `GET /api/playlists/spotify`, and any playlist route added later. The hosted server uses no Spotify credential; trusted visitors send from their own browser (guest-spotify).

#### Scenario: Create is refused
- **WHEN** a trusted visitor calls `POST /api/playlists/send`
- **THEN** the API answers 403 `{"error": "refused", "message": "This DJ doesn't take requests."}` and nothing is written

#### Scenario: A new route stays closed
- **WHEN** a route is later added under `/api/playlists/` and not listed as read-only
- **THEN** the hosted site refuses it
