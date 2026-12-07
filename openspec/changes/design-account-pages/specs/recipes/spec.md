## ADDED Requirements

### Requirement: Recipes share the date range chips
The Time slot, Discovery and Binge recipes SHALL each show the Date range chips used on Browse: Last 30 days, This year, Last 12 months, All time and Custom (which opens the calendar). Presets count back from the last day with plays. The range SHALL replace Time slot's "Listening from" chips, Discovery's Year menu and Binge's Years slider. Time slot counts plays in the range, Discovery picks songs first heard in the range, and Binge picks binges that start in the range. Each recipe SHALL start on All time.

#### Scenario: Discovery over the last 12 months
- **WHEN** the visitor opens Discovery and picks Last 12 months
- **THEN** the results are songs first played in the 365 days ending on the last day with plays

#### Scenario: Binge with a custom range
- **WHEN** the visitor picks Custom on Binge and applies 1 March 2024 – 31 May 2024
- **THEN** only binges that start in that range are listed
