# dig-deep Specification

## Purpose
TBD - created by archiving change design-dig-deep. Update Purpose after archive.

## Requirements

### Requirement: Dig Deep layout
Dig Deep SHALL show the title "Dig Deep", "Explore your listening with SQL.", a **Schema map** card in place of a schema list, above the Write SQL card, that is collapsed by default and opens when its header (with a chevron) is clicked, a Write SQL card with example chips, the editor, Run query and Clear, and a Results card. On the hosted site the chips pick a pre-defined query and its SQL is shown read-only.

#### Scenario: Open the schema map
- **WHEN** the visitor clicks the Schema map card's header
- **THEN** the card expands to show the draggable map and the chevron turns to point up

#### Scenario: Pick an example
- **WHEN** the visitor presses the "Top artists" chip
- **THEN** the editor shows that example's SQL

### Requirement: Add query results to the playlist
When a result has artist and track columns (any case, or `artist_name` and `track_name`), the Results card SHALL show row checkboxes, "N of M selected", and the add bar "Add N songs to your in-app playlist: this query", following the in-app playlist rules. Without them, the rows SHALL still show with the note "Add artist_name and track_name to SELECT so songs can go in your playlist."

#### Scenario: Query without tracks
- **WHEN** the query returns only `plays`
- **THEN** the rows show, the note appears and there is no add bar

### Requirement: SQL errors in plain words
A failed query SHALL show in the Results card with a heading by kind: "Syntax error" (with "Check line N for a missing comma or a typo, then run the query again."), "Query took too long" (labelled "Stopped after 10 s"), "Unknown column" (naming it), "No table to read from" (a missing FROM), or the database's message for anything else. The editor SHALL be outlined in the error colour with a one-line hint under it.

#### Scenario: Missing comma
- **WHEN** the visitor runs `SELECT artist_name COUNT(*) FROM scrobbles`
- **THEN** the Results card says "Syntax error" and points to line 1

### Requirement: Queries stop after 10 seconds
A query SHALL be stopped after 10 seconds and reported as "Query took too long", with nothing changed.

#### Scenario: Slow query
- **WHEN** a query runs longer than 10 seconds
- **THEN** it stops and the Results card says "Query took too long"
