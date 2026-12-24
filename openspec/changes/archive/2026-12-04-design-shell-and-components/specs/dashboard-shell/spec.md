## ADDED Requirements

### Requirement: Old addresses keep working
Each address from before the 7v2 redesign SHALL redirect to its new page, keeping its query string: `/dashboards` → `/browse`, `/dashboards/<page>` → `/browse/<page>` (with `new-artists` → `new-finds` and `slot` → `when-you-listen`), `/playlists` → `/recipes`, `/analyst` → `/dig-deep`, `/ai` → `/recipes`, and the earlier `/genre`, `/artist`, `/sql`, `/schema` redirects SHALL point at their new targets. A redirect SHALL replace the history entry, so Back doesn't loop.

#### Scenario: Bookmarked dashboard
- **WHEN** a visitor opens `/dashboards/genre?tag=rock`
- **THEN** they land on `/browse/genre?tag=rock`

#### Scenario: Old schema link
- **WHEN** a visitor opens `/schema`
- **THEN** they land on `/dig-deep?schema=open`

### Requirement: One visual system
Every page SHALL use the tokens in `web/src/theme.css`, which SHALL match the Figma 7v2 "Product" variables, and `.streamlit/config.toml` SHALL use the same colours. Body text SHALL keep at least 4.5:1 contrast with its background, and large text and controls at least 3:1.

#### Scenario: Token change
- **WHEN** a colour token changes in `theme.css`
- **THEN** the same change is made in `.streamlit/config.toml` and the Figma variables in the same PR
