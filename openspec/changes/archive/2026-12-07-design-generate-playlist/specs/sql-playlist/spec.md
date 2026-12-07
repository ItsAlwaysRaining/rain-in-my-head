## MODIFIED Requirements

### Requirement: Hosted site runs only pre-defined queries and refuses Create
On the hosted site the SQL tab SHALL let a visitor pick a pre-defined query by name and preview it; nothing can be typed. A SQL-type preview with typed SQL, or an unknown query name, SHALL be refused with 403 `refused` and "This DJ doesn't take requests." A pre-defined preview counts toward the visitor's heavy-request limit, as on Analyst.

#### Scenario: Visitor previews a pre-defined query
- **WHEN** a hosted visitor previews a pre-defined query by name
- **THEN** the preview comes back

#### Scenario: Visitor sends typed SQL
- **WHEN** a hosted visitor sends a SQL-type preview with typed SQL
- **THEN** the API answers 403 `refused` and nothing runs

#### Scenario: Visitor clicks Create
- **WHEN** a hosted visitor wants the SQL rows on Spotify
- **THEN** there is no Create button on the SQL tab; they add the rows to the playlist, and Generate Playlist's locked dialog explains sending

## REMOVED Requirements

### Requirement: Create on Spotify uses the existing path
**Reason**: The SQL tab adds its rows to the in-app playlist like every recipe; Generate Playlist sends them.
**Migration**: See `generate-playlist` "Send to Spotify".
