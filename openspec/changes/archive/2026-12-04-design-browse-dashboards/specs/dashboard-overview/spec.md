## ADDED Requirements

### Requirement: A banner says the page is narrowed
While a period is selected on the over-time chart, the Overview SHALL show a banner under the title: "Narrowed to <period> — every chart shows only that <grain>" with a "× Show whole range" button that clears the selection. The banner SHALL be announced to screen readers when it appears.

#### Scenario: Month selected
- **WHEN** the visitor clicks the Nov 2025 bar with Month grain
- **THEN** the banner reads "Narrowed to Nov 2025 — every chart shows only that month"

#### Scenario: Clear from the banner
- **WHEN** the visitor presses "× Show whole range"
- **THEN** the selection clears and the banner goes away
