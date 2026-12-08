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

### Requirement: Last.fm API tab
On the owner's Mac, Settings SHALL have a Last.fm API tab that shows whether the Last.fm key and user are set, shows the user name but never the key, and has a Check connection button that reports OK or the Last.fm error. The page SHALL NOT accept or store a key. The hosted site SHALL refuse its API.

#### Scenario: Key missing
- **WHEN** `LASTFM_API_KEY` is not set and the owner opens the tab
- **THEN** it says the key is missing and how to add it to `.env`

#### Scenario: Check connection
- **WHEN** the owner presses Check connection with valid values
- **THEN** the tab says the connection works and names the Last.fm user

### Requirement: Load your data tab
On the owner's Mac, Settings SHALL have a Load your data tab showing the last scrobble and last sync, and buttons Fetch new scrobbles, Rebuild database and Enrich tags that run the CLI steps in the background. Only one job SHALL run at a time. While it runs the tab SHALL show progress and the latest log lines; when it ends it SHALL show the result and the app's data SHALL refresh. The hosted site SHALL refuse its API.

#### Scenario: Fetch new scrobbles
- **WHEN** the owner presses Fetch new scrobbles
- **THEN** the job runs, its log lines appear, and when it finishes the tab shows how many scrobbles were added

#### Scenario: Second job while one runs
- **WHEN** a job is running and another button is pressed
- **THEN** the buttons are disabled and the server refuses a second job
