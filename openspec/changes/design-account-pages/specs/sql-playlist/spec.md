## REMOVED Requirements

### Requirement: SQL tab builds a playlist from a query
**Reason**: SQL now lives on Dig Deep, whose results add songs to the playlist directly (openspec design-dig-deep).
**Migration**: Write the query on Dig Deep and use its Add to playlist. `/recipes?type=sql` opens Dig Deep.

### Requirement: Missing Columns state
**Reason**: Only the Recipes SQL tab showed it; Dig Deep adds whichever rows have an artist and track.
**Migration**: None.

### Requirement: Extra columns appear in the preview
**Reason**: Dig Deep's results table shows every column.
**Migration**: None.
