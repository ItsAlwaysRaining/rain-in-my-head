# browse-pages Specification

## Purpose
TBD - created by archiving change design-browse-dashboards. Update Purpose after archive.

## Requirements

### Requirement: Cards name their range
Every chart and table on a Browse page SHALL sit in a card with a title and, under it, the range it covers in small capitals (for example `LAST 12 MONTHS` or `NOV 2025`). A card with an explanation SHALL have an ⓘ button that shows it on click or focus and is labelled "About <card title>" for screen readers.

#### Scenario: Range line follows the filter
- **WHEN** the visitor picks This year on the Overview
- **THEN** every card's range line reads `THIS YEAR`

#### Scenario: Help by keyboard
- **WHEN** the visitor tabs to a card's ⓘ and presses Enter
- **THEN** its explanation shows, and Escape hides it

### Requirement: Drill-down pages carry the Overview's range
Artist, Genre, When you listen, New finds and Mainstream SHALL start with the range they were opened with, label the range chips "Date range · carried over from Overview", and have a "← Back" link that returns to the Overview with its filters.

#### Scenario: Opened from a selected month
- **WHEN** Nov 2025 is selected on the Overview and the visitor opens an artist
- **THEN** the Artist page covers Nov 2025 and its range chips show Custom

#### Scenario: Back keeps the filters
- **WHEN** the visitor presses ← Back on the Genre page
- **THEN** the Overview opens with the same range, grain and selected period as before
