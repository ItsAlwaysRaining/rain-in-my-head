# generate-playlist Specification

## Purpose
TBD - created by archiving change design-generate-playlist. Update Purpose after archive.

## Requirements

### Requirement: Empty playlist
When the in-app playlist has no songs, Generate Playlist SHALL show "Your playlist is empty", "Add songs from Browse, Recipes, or Dig Deep. They collect here.", and links **Start in Browse** and **Try a recipe**.

#### Scenario: Nothing added yet
- **WHEN** a visitor opens Generate Playlist with an empty playlist
- **THEN** the empty state shows with both links

### Requirement: Review the playlist by source
With songs, the page SHALL show "Your playlist · N of 200", "Grouped by where each song came from.", a playlist name field (default "Rain in My Head mix") with Private / Public, and **Clear all**. Songs SHALL be grouped by where they were added from, each group showing its song count, the first 3 songs and "Show all N songs". Each song SHALL have **Remove**, and each group **Remove all from this source**. The name and Private / Public SHALL be kept across reloads.

#### Scenario: Remove one song
- **WHEN** the visitor presses Remove on a song
- **THEN** it leaves the playlist and the count and badge drop by one

#### Scenario: Remove a source
- **WHEN** the visitor presses Remove all from this source
- **THEN** every song in that group leaves the playlist

### Requirement: Clear all asks first
**Clear all** SHALL open a dialog asking to confirm; confirming SHALL empty the playlist and Cancel SHALL leave it unchanged.

#### Scenario: Cancel
- **WHEN** the visitor presses Clear all, then Cancel
- **THEN** the playlist is unchanged

### Requirement: Download the song list
Anyone SHALL be able to download the playlist as a CSV with columns `artist`, `track`, `plays`, `source`, named after the playlist.

#### Scenario: Guest downloads
- **WHEN** a hosted guest presses Download song list (CSV)
- **THEN** a CSV of the playlist's songs downloads

### Requirement: Send to Spotify
On the owner's Mac, **Send to Spotify** SHALL match the songs on Spotify in playlist order and create the playlist with the chosen name and visibility, showing progress while sending. When done, a dialog SHALL say how many tracks were added and how many had no match, with **Open in Spotify** and **Show skipped tracks**. If sending fails, a dialog SHALL say nothing was created and the playlist is still here, with **Try again**. The playlist SHALL NOT be emptied after sending.

#### Scenario: Sent with misses
- **WHEN** 62 songs are sent and 3 have no Spotify match
- **THEN** the dialog says the playlist is on Spotify with 59 tracks and 3 were skipped

#### Scenario: Spotify fails
- **WHEN** Spotify doesn't respond
- **THEN** the error dialog offers Try again and the playlist is unchanged

### Requirement: Sending is locked on the hosted site
On the hosted site, **Send to Spotify** SHALL open a dialog "Sending to Spotify needs an invite code", saying guests can still see the playlist and download the song list, with Close, Download song list (CSV) and Log in with invite code. `POST /api/playlists/send` SHALL be refused there with 403 `refused`.

#### Scenario: Guest presses Send
- **WHEN** a hosted guest presses Send to Spotify
- **THEN** the locked dialog opens and nothing is sent

### Requirement: Trusted visitors who aren't connected
On the hosted site, when a trusted visitor who hasn't connected Spotify presses **Send to Spotify**, the page SHALL say "Connect your Spotify" with a link to Settings › Connect your Spotify, and SHALL send nothing.

#### Scenario: Not connected
- **WHEN** a trusted visitor without a Spotify connection presses Send to Spotify
- **THEN** the Connect your Spotify message links to Settings
