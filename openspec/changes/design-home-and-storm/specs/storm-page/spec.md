## ADDED Requirements

### Requirement: Escape leaves Storm
Pressing Escape on Storm SHALL stop any sound and go back to the page the visitor came from, or to the home page if Storm was opened directly. The on-screen hint SHALL say "Press Esc or click the cloud to go back". Escape SHALL NOT leave Storm while a slider or other control is being used with the keyboard in a way that needs Escape.

#### Scenario: From the home page
- **WHEN** a visitor opens Storm from the bolt and presses Escape
- **THEN** the home page opens and no sound plays

#### Scenario: Opened directly
- **WHEN** a visitor opens `/storm` in a new tab and presses Escape
- **THEN** the home page opens
