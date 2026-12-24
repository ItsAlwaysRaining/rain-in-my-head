# home-page Specification

## Purpose
TBD - created by archiving change design-home-and-storm. Update Purpose after archive.

## Requirements

### Requirement: Hero with the way into Storm
The home page SHALL show the 7v2 hero art (neon "Rain in My Head" wordmark arched over the storm cloud and figure, with falling rain) and the lightning bolt on the cloud. The bolt SHALL be a link labelled "Storm mode" that opens Storm. The page SHALL have a level-1 heading "Rain in My Head" for screen readers. With reduced motion, the rain SHALL NOT animate.

#### Scenario: Open Storm from the bolt
- **WHEN** a visitor clicks or presses Enter on the bolt
- **THEN** Storm opens

#### Scenario: Reduced motion
- **WHEN** the visitor's system asks for reduced motion
- **THEN** the hero shows without moving rain

### Requirement: How to use, in four steps
Below the hero, the home page SHALL show the heading "How to use Rain in My Head" and four step cards in order: Browse (step 1), Recipes (step 2), Dig Deep (step 3), Generate Playlist (step 4). Each card SHALL be one link to its section, with its step number, a title, a short description and a "Go to <section> →" line. Cards SHALL sit in one row on wide screens and stack on narrow ones with no sideways scrolling. A locked section's card SHALL still link; the section's own page handles access.

#### Scenario: Wide screen
- **WHEN** the home page is opened at 1440px wide
- **THEN** the four step cards sit in one row in step order

#### Scenario: Phone
- **WHEN** the home page is opened at 360px wide
- **THEN** the cards stack in step order and nothing scrolls sideways

#### Scenario: Card opens its section
- **WHEN** a visitor activates the Dig Deep card
- **THEN** `/dig-deep` opens
