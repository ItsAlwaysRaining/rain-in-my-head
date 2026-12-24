# song-page Specification

## Purpose
TBD - created by archiving change design-browse-song-and-add. Update Purpose after archive.

## Requirements

### Requirement: Song page
`/browse/song?track=<track_key>` SHALL show one song: its album art, title, "by <artist>" linking to the Artist page, the album, plays in the range, and the date first played. It SHALL have the range chips carried over from where it was opened, and KPIs for Plays (with change vs. the previous period of equal length), Rank among songs of the artist's top genre in the range ("#1 in indie"), and Listening time (with the per-play length). It SHALL show plays per month and "When you play it most": the three weekday-and-hour slots with the most plays, each with its share of the song's plays. An unknown track SHALL show a notice, not an empty page.

#### Scenario: Opened from a table
- **WHEN** the visitor clicks a song name in a Browse table for the last 12 months
- **THEN** the Song page opens for that song with Last 12 months selected

#### Scenario: Most played slots
- **WHEN** a song has 7 of its 41 plays on Thursdays 15:00–16:00, its busiest slot
- **THEN** the first row of "When you play it most" reads "Thursday 15:00–16:00 · 17% · 7"

#### Scenario: Unknown track
- **WHEN** the page is opened with a track key that has no plays
- **THEN** a notice says the song wasn't found

### Requirement: Song data is shared and access-checked
The Song page's numbers SHALL come from one shared function in `src/rain_in_my_head/` used by the API, and `GET /api/song` SHALL be open to visitors who can open the Artist page.

#### Scenario: Guest
- **WHEN** a logged-in guest opens a Song page on the hosted site
- **THEN** it loads, because guests can open the Artist page
