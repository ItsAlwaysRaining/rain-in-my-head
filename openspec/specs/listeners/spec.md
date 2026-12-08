# listeners Specification

## Purpose
TBD - created by archiving change design-listeners. Update Purpose after archive.

## Requirements

### Requirement: Load a listener
On the owner's Mac, Settings SHALL have a Listeners tab with Last.fm username, display name, a choice of the last 1 year (default) or full history, and Start pulling, which fetches and builds that user's plays in the background with a progress bar. Each listener's data SHALL be stored in its own git-ignored folder and SHALL never be published or sent to the hosted site.

#### Scenario: Pull a year
- **WHEN** the owner enters a Last.fm username and presses Start pulling with the default choice
- **THEN** only that user's last 365 days are fetched and the progress bar fills as pages arrive

#### Scenario: Remove a listener
- **WHEN** the owner confirms Remove on a listener
- **THEN** that listener's folder is deleted and they leave the switcher

### Requirement: Listener switcher
When more than one listener is loaded, the header SHALL show "Listening as" with a menu of listeners. Choosing one SHALL make every page show that listener's data until another is chosen. An unknown or removed listener SHALL fall back to You.

#### Scenario: Switch listener
- **WHEN** the owner picks a friend in the switcher and opens Overview
- **THEN** the totals are the friend's, not the owner's
