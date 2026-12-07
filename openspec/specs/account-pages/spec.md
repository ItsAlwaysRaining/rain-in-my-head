# account-pages Specification

## Purpose
TBD - created by archiving change design-account-pages. Update Purpose after archive.

## Requirements

### Requirement: Log in card
The Log in page SHALL show the lede "Enter your invite code. Trusted codes unlock Send to Spotify.", a card titled "Log in · Invite only" with the Invite code field, "Codes look like xxxx-xxxx-xxxx-xxxx." and **Log in**, and the privacy note. It SHALL NOT ask for a name.

#### Scenario: Open Log in
- **WHEN** a logged-out visitor opens /login
- **THEN** the card shows one Invite code field and the privacy note

### Requirement: Not found page
An unknown address SHALL show the umbrella drawing, "Not found", "404 · this page got washed away.", **Go home** (to /) and **Open Browse** (to /browse).

#### Scenario: Unknown address
- **WHEN** the visitor opens /nowhere
- **THEN** the Not found page shows with both buttons

### Requirement: Settings tabs
Settings SHALL live at /settings/<tab> with chips for the tabs the visitor can open: **Spotify API** for trusted visitors and the owner, **Visitors** for the owner only. The top bar SHALL show one **Settings** link to trusted visitors and the owner, in place of Owner. /owner/visitors and /visitors SHALL redirect to /settings/visitors.

#### Scenario: Owner opens Settings
- **WHEN** the owner opens Settings on their Mac
- **THEN** the Spotify API and Visitors chips show, and Visitors lists who used an invite code

#### Scenario: Trusted visitor opens Settings
- **WHEN** a trusted visitor opens Settings
- **THEN** only the Spotify API chip shows
