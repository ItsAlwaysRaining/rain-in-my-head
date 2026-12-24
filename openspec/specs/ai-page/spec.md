# ai-page Specification

## Purpose
The AI item in the TypeScript app's top nav and its `/ai` page. Until the AI playlist (#32) is built, the page tells visitors that it is planned and links to the issue.

## Requirements

### Requirement: Coming soon placeholder
Until the AI playlist is built, the Recipes AI tab (`/recipes?type=ai`) SHALL show a Coming soon card that describes the AI playlist and links to GitHub issue #32 in a new tab, with no add bar. `/ai` SHALL redirect to `/recipes`.

#### Scenario: Placeholder content
- **WHEN** the AI recipe is open
- **THEN** it shows a "Coming soon" card describing the AI playlist and a link to issue #32 that opens in a new tab

#### Scenario: Playlist Generator tab unchanged
- **WHEN** a visitor opens the AI chip in Recipes (the renamed Playlist Generator)
- **THEN** it shows the same Coming soon card with the link to issue #32

#### Scenario: Old address
- **WHEN** a visitor opens `/ai`
- **THEN** `/recipes` opens

### Requirement: AI page access
The AI recipe SHALL open for anyone who can open Recipes, and SHALL load no data. The `ai` page key SHALL stay grantable so existing invite codes keep working.

#### Scenario: Guest sees AI
- **WHEN** a guest is logged in to the hosted site and opens Recipes
- **THEN** the AI chip is there and its tab shows the Coming soon card

#### Scenario: No data loaded
- **WHEN** the AI recipe opens
- **THEN** it makes no `/api` data request
