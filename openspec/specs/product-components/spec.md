# product-components Specification

## Purpose
TBD - created by archiving change design-shell-and-components. Update Purpose after archive.

## Requirements

### Requirement: Toast confirms an action
The site SHALL have one Toast area, bottom-right on desktop and full-width at the bottom under 800px. A toast SHALL be announced politely to screen readers (`role="status"`), stay at least 5 seconds, pause while hovered or focused, and have a close button. An optional action link (such as "View playlist") SHALL be keyboard reachable.

#### Scenario: Toast shows and goes
- **WHEN** a page shows the toast "Added 12 tracks"
- **THEN** it appears, a screen reader announces it, and it disappears after 5 seconds unless hovered or focused

#### Scenario: Closed by hand
- **WHEN** the visitor presses the toast's close button
- **THEN** the toast is removed at once

### Requirement: Calendar popover picks a date range
The Calendar popover SHALL let the visitor pick a start and end date with the mouse or keyboard (arrow keys move by day, Page Up/Down by month, Enter picks), show the chosen range, and have Cancel and Apply. It SHALL open over a scrim, trap focus while open, close on Escape or Cancel without changing anything, and return focus to the control that opened it.

#### Scenario: Pick a range by keyboard
- **WHEN** the visitor opens the calendar, moves with the arrow keys, presses Enter on two dates and then Apply
- **THEN** the range is applied and focus returns to the control that opened it

#### Scenario: Escape
- **WHEN** the calendar is open and the visitor presses Escape
- **THEN** it closes and the previous range is unchanged
