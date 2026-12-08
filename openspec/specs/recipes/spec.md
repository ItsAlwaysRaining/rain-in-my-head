# recipes Specification

## Purpose
TBD - created by archiving change design-recipes. Update Purpose after archive.

## Requirements

### Requirement: Recipes hub
`/recipes` with no recipe chosen SHALL show the title "Recipes", the line "Ready-made ways to pick songs. Every recipe ends in “Add to playlist”.", chips for Time slot, Discovery, Binge and AI, and one card per recipe with a short description and an "Open →" link. Choosing a chip or card SHALL open that recipe and put it in the address (`?type=`). SQL is on Dig Deep, so `/recipes?type=sql` SHALL open Dig Deep.

#### Scenario: Open a recipe from the hub
- **WHEN** the visitor presses "Open →" on the Binge card
- **THEN** `/recipes?type=binges` opens with Binge selected

#### Scenario: Old SQL link
- **WHEN** the visitor opens `/recipes?type=sql`
- **THEN** Dig Deep opens

### Requirement: Every recipe ends in Add to playlist
A recipe page SHALL show its settings card and a Results card with the preview rows, row checkboxes (all ticked), "N of M selected · Select all · Select none", and the add bar "Add N songs to your in-app playlist: <recipe summary>". Adding SHALL follow the in-app playlist rules (duplicates skipped, 200 limit, toast).

#### Scenario: Add a time slot
- **WHEN** the Time slot recipe previews 50 songs for Friday 17:00–19:00 and the visitor unticks 2 and presses Add
- **THEN** 48 songs are added and the toast confirms it

### Requirement: Loading and no results
While a preview loads for the first time, the Results card SHALL show the loader. When the preview has no songs, it SHALL show "No songs match these filters" and a "Reset filters" button that restores that recipe's defaults, and the add button SHALL be disabled.

#### Scenario: Filters too strict
- **WHEN** the Binge recipe's minimum plays is set so high that nothing matches
- **THEN** the Results card says "No songs match these filters" and Reset filters brings back the defaults

### Requirement: Recipes share the date range chips
The Time slot, Discovery and Binge recipes SHALL each show the Date range chips used on Browse: Last 30 days, This year, Last 12 months, All time and Custom (which opens the calendar). Presets count back from the last day with plays. The range SHALL replace Time slot's "Listening from" chips, Discovery's Year menu and Binge's Years slider. Time slot counts plays in the range, Discovery picks songs first heard in the range, and Binge picks binges that start in the range. Each recipe SHALL start on All time.

#### Scenario: Discovery over the last 12 months
- **WHEN** the visitor opens Discovery and picks Last 12 months
- **THEN** the results are songs first played in the 365 days ending on the last day with plays

#### Scenario: Binge with a custom range
- **WHEN** the visitor picks Custom on Binge and applies 1 March 2024 – 31 May 2024
- **THEN** only binges that start in that range are listed

### Requirement: Binge window slider and info tips
Binge SHALL set its window with a slider from 1 to 30 days (default 7), not chips. The Binge window and "Min. plays in the window" labels SHALL each have an "i" in a circle beside them. Hovering or focusing it SHALL show its helper text. Every slider help icon in the app SHALL use the same "i" and tip.

#### Scenario: Read the window help
- **WHEN** the visitor hovers or tabs to the "i" beside Binge window
- **THEN** a tip says how the window is counted

### Requirement: Discovery playlist order labels
Discovery's Playlist order chips SHALL read "Most Plays" (default) and "Order discovered".

#### Scenario: Default order
- **WHEN** the visitor opens Discovery
- **THEN** "Most Plays" is the selected Playlist order

### Requirement: Recipes send nothing to Spotify
A recipe page SHALL NOT offer Create on Spotify. Its songs reach Spotify only by adding them to the in-app playlist and sending from Generate Playlist.

#### Scenario: No create button
- **WHEN** the visitor opens any recipe
- **THEN** there is no Create on Spotify button or Spotify notice under the cards
