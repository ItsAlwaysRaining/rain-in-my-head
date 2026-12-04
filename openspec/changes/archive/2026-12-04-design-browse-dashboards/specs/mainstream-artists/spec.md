## MODIFIED Requirements

### Requirement: The page shows one listener band
The Mainstream vs. niche page SHALL show the band in its title as "Artists with <band> listeners" (for example "Artists with 100k–1M listeners"), with its share of the user's plays in the range and the number of artists under it. The band is one of the five labels the Overview chart uses (`<10k`, `10k–100k`, `100k–1M`, `1M–5M`, `5M+`). Chips labelled "Last.fm listeners" SHALL switch band in place, updating the address. The share is calculated the same way as the chart's bar, so it matches the bar exactly.

#### Scenario: Band with plays
- **WHEN** the user opens the page for the band `100k–1M` for the last 12 months, and that band holds 18% of the plays with a known listener count
- **THEN** the title reads "Artists with 100k–1M listeners" and the summary shows the last 12 months and `18%`

#### Scenario: Unknown band
- **WHEN** the page is opened with a band that is not one of the five labels
- **THEN** the page shows a notice that the band does not exist and no artist table

#### Scenario: Switch band
- **WHEN** the visitor picks the `1M–5M` chip
- **THEN** the page shows that band for the same range without a full reload
