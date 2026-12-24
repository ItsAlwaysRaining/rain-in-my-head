## ADDED Requirements

### Requirement: Trusted visitors who aren't connected
On the hosted site, when a trusted visitor who hasn't connected Spotify presses **Send to Spotify**, the page SHALL say "Connect your Spotify" with a link to Settings › Connect your Spotify, and SHALL send nothing.

#### Scenario: Not connected
- **WHEN** a trusted visitor without a Spotify connection presses Send to Spotify
- **THEN** the Connect your Spotify message links to Settings
