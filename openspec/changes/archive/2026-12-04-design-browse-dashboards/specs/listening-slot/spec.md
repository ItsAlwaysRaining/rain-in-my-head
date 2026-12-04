## MODIFIED Requirements

### Requirement: Day, Hour and range are in the address
The page's weekday, start hour, end hour and date range SHALL be in its address (`day`, `hour`, `end_hour`, `start`, `end`), so it can be bookmarked and shared. `end_hour` SHALL default to `hour + 1`. The page SHALL have Day, Start and End pickers beside the range; changing one SHALL update the address and the table without leaving the page. End SHALL always be later than Start, up to 24:00.

#### Scenario: Old link
- **WHEN** the page is opened with `day=Thu&hour=15` and no `end_hour`
- **THEN** it shows Thursday 15:00–16:00 and the End picker reads 16:00

#### Scenario: Widen the slot
- **WHEN** the visitor sets End to 18:00
- **THEN** the address gains `end_hour=18`, the title reads "Thursdays, 15:00–18:00", and the table lists tracks from all three hours

#### Scenario: Change the day
- **WHEN** the visitor picks Saturday in the Day picker
- **THEN** the page shows Saturday's tracks for the same hours and range

#### Scenario: Opened from the heatmap
- **WHEN** the Overview shows 1–31 March 2026 and the user clicks the Thursday 15:00 square
- **THEN** the page opens for Thursday, 15:00–16:00, 1–31 March 2026, with Custom selected

#### Scenario: Change the hour
- **WHEN** the user picks 16:00 in the Start picker while End is 16:00
- **THEN** the address's `hour` becomes 16, End moves to 17:00, and the table shows that hour's tracks
