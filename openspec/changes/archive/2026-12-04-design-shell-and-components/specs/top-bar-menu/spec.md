## MODIFIED Requirements

### Requirement: Every section is in the top bar for everyone
The top bar SHALL list the primary sections `1 Browse`, `2 Recipes`, `3 Dig Deep` and `4 Generate Playlist`, then a divider, then `About` and `Contact`, in that order for every visitor: logged out, guest, trusted and owner. The numbers SHALL be part of the visible label. A section SHALL NOT be hidden because the visitor lacks access to it. Visitors SHALL NOT be in the top bar; on the owner's Mac it SHALL be reached from an `Owner` link after Contact, shown only when the visitor can open Visitors.

#### Scenario: Guest sees the full menu
- **WHEN** a logged-in guest opens any page
- **THEN** the top bar lists the four numbered sections, About and Contact, and no Owner link

#### Scenario: Logged-out visitor sees the full menu
- **WHEN** a visitor who is not logged in opens the login page
- **THEN** the top bar lists the four numbered sections, About and Contact

#### Scenario: Owner on their Mac
- **WHEN** the site runs on the owner's Mac, where every page opens
- **THEN** the top bar lists all six sections, none locked, and an Owner link that opens Visitors

### Requirement: Tablet widths use short labels
Between 801px and 1100px wide, the top bar SHALL show "Generate" for "Generate Playlist". Every other label SHALL stay the same. Above 1100px the full labels SHALL show.

#### Scenario: Tablet width
- **WHEN** the site is opened at 1000px wide
- **THEN** the top bar shows "4 Generate" on one line with the other sections

#### Scenario: Desktop width
- **WHEN** the site is opened at 1440px wide
- **THEN** the top bar shows "4 Generate Playlist"

### Requirement: Locked sections look locked
A section the visitor cannot open SHALL be marked locked with a lock icon and a muted style. The lock SHALL also be given in text that a screen reader announces, with the reason: "Log in to open" when logged out, "Owner only" for an owner-only page, and "Not in your invite code" otherwise. Locked SHALL NOT be shown by colour alone.

#### Scenario: Guest and Analyst
- **WHEN** a logged-in guest who can open Dig Deep looks at the top bar
- **THEN** `3 Dig Deep` has no lock

#### Scenario: Open sections look as before
- **WHEN** a section is one the visitor can open
- **THEN** it has no lock

### Requirement: A click on a locked section shows no data
A locked section SHALL stay a link to its normal address. Opening it SHALL send a logged-out visitor to the login page, or show "Not available to you" to a logged-in visitor. It SHALL NOT make any data request.

#### Scenario: Logged-out click
- **WHEN** a logged-out visitor clicks `3 Dig Deep`
- **THEN** they are sent to the login page and no data request is made

#### Scenario: Guest click
- **WHEN** a guest opens `/owner/visitors`
- **THEN** the page "Not available to you" shows and no data request is made

## ADDED Requirements

### Requirement: The current section is marked
The section that contains the current page SHALL be shown in the Rain colour, bold, with a short bar under it, and SHALL carry `aria-current="page"`. The mark SHALL NOT rely on colour alone.

#### Scenario: On a Browse page
- **WHEN** the visitor is on `/browse/genre`
- **THEN** `1 Browse` is marked current and no other section is

### Requirement: Generate Playlist shows how many tracks are waiting
`4 Generate Playlist` SHALL show a badge with the number of tracks in the playlist being built, and a screen reader SHALL announce it as "N tracks". The badge SHALL be hidden when the number is 0.

#### Scenario: Empty playlist
- **WHEN** no tracks have been added
- **THEN** no badge shows

#### Scenario: Tracks added
- **WHEN** 37 tracks are in the playlist being built
- **THEN** the badge shows 37 and a screen reader reads "Generate Playlist, 37 tracks"
