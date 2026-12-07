# recipes Specification

## Purpose
TBD - created by archiving change design-recipes. Update Purpose after archive.

## Requirements

### Requirement: Recipes hub
`/recipes` with no recipe chosen SHALL show the title "Recipes", the line "Ready-made ways to pick songs. Every recipe ends in “Add to playlist”.", chips for Time slot, Discovery, Binge, AI and SQL, and one card per recipe with a short description and an "Open →" link. Choosing a chip or card SHALL open that recipe and put it in the address (`?type=`).

#### Scenario: Open a recipe from the hub
- **WHEN** the visitor presses "Open →" on the Binge card
- **THEN** `/recipes?type=binges` opens with Binge selected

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

### Requirement: Recipes send nothing to Spotify
A recipe page SHALL NOT offer Create on Spotify. Its songs reach Spotify only by adding them to the in-app playlist and sending from Generate Playlist.

#### Scenario: No create button
- **WHEN** the visitor opens any recipe
- **THEN** there is no Create on Spotify button or Spotify notice under the cards
