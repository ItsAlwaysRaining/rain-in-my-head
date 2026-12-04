# in-app-playlist Specification

## Purpose
TBD - created by archiving change design-browse-song-and-add. Update Purpose after archive.

## Requirements

### Requirement: The in-app playlist is kept in the browser
The site SHALL keep one in-app playlist per browser, saved across visits, holding up to 200 songs. Each song SHALL keep its track, artist, album art and the play count it was added with. Nothing SHALL be sent to Spotify until the visitor sends it from Generate Playlist. The top bar's Generate Playlist badge SHALL show the number of songs.

#### Scenario: Survives a reload
- **WHEN** the visitor adds 12 songs and reloads the page
- **THEN** the badge still shows 12

### Requirement: Add songs from Browse
Every Browse song or artist table SHALL have a checkbox per row, all ticked by default, a "N of M selected · Select all · Select none" line, and an add bar under it reading "Add N songs to your in-app playlist: <scope>" with an "Add N to playlist" button. For artist rows, each ticked artist SHALL add their top 5 songs in the range. A song already in the playlist SHALL NOT be added twice. Checkboxes SHALL be keyboard operable and labelled with the row's name.

#### Scenario: Add three of four songs
- **WHEN** on the Artist page the visitor unticks one of four songs and presses "Add 3 to playlist"
- **THEN** three songs are added and the badge grows by three

#### Scenario: Duplicates skipped
- **WHEN** two of the songs being added are already in the playlist
- **THEN** only the new ones are added and the toast says "Duplicates were skipped"

#### Scenario: Nothing ticked
- **WHEN** no row is ticked
- **THEN** the add button is disabled

### Requirement: A toast confirms each add
After an add, a toast SHALL say how many songs were added, the new total, whether duplicates were skipped, and link to Generate Playlist.

#### Scenario: Toast after an add
- **WHEN** 25 songs are added to a playlist of 37
- **THEN** a toast reads "Added 25 songs to your in-app playlist" with "Now 62 songs" and a "Generate Playlist →" link

### Requirement: The playlist never goes over 200
When an add would take the playlist over 200 songs, a dialog SHALL say how many there are and would be, and offer "Keep top 200 by total play count" (default) or "Keep a random 200", with Cancel and "Add and trim to 200". Cancel SHALL leave the playlist unchanged. The dialog SHALL trap focus and close on Escape as Cancel.

#### Scenario: Trim by plays
- **WHEN** the playlist has 162 songs, the visitor adds 50 and chooses "Keep top 200 by total play count"
- **THEN** the playlist has 200 songs: the 200 with the most plays among the 212

#### Scenario: Cancel
- **WHEN** the visitor presses Cancel or Escape in the dialog
- **THEN** the playlist still has 162 songs
