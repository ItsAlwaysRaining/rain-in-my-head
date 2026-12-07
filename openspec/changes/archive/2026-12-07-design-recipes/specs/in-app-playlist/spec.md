## MODIFIED Requirements

### Requirement: Add songs from Browse
Every Browse song or artist table SHALL have a checkbox per row, all ticked by default, a "N of M selected · Select all · Select none" line, and an add bar under it reading "Add N songs to your in-app playlist: <scope>" with an "Add N to playlist" button. For artist rows, each ticked artist SHALL add their top 5 songs in the range. A song already in the playlist SHALL NOT be added twice. Checkboxes SHALL be keyboard operable and labelled with the row's name.

#### Scenario: Add three of four songs
- **WHEN** on the Artist page the visitor unticks one of four songs and presses "Add 3 to playlist"
- **THEN** three songs are added and the badge grows by three

#### Scenario: Duplicates skipped
- **WHEN** two of the songs being added are already in the playlist
- **THEN** only the new ones are added and the toast says how many duplicate songs were skipped

#### Scenario: Nothing ticked
- **WHEN** no row is ticked
- **THEN** the add button is disabled

### Requirement: A toast confirms each add
After an add, a toast SHALL say how many songs were added, the new total, and link to Generate Playlist. When any of the songs were skipped as duplicates (already in the playlist, or listed more than once in the same add, as a Binge recipe can), the toast SHALL say how many: "N duplicate songs were skipped, so your playlist has no repeats." This applies to every add button, on every page.

#### Scenario: Toast after an add
- **WHEN** 25 songs are added to a playlist of 37
- **THEN** a toast reads "Added 25 songs to your in-app playlist" with "Now 62 songs" and a "Generate Playlist →" link

#### Scenario: Duplicates named in the toast
- **WHEN** 50 Binge rows are added and 6 of them repeat a song already in the add or in the playlist
- **THEN** 44 songs are added and the toast says "6 duplicate songs were skipped, so your playlist has no repeats."

## ADDED Requirements

### Requirement: Generate Playlist explains duplicates
The Generate Playlist page SHALL say, near the top, that each song appears once: adding a song that is already in the playlist skips it.

#### Scenario: Note on Generate
- **WHEN** the visitor opens Generate Playlist
- **THEN** a note says "Each song is in your playlist once. Adding a song that's already here skips it, so there are no repeats."
