# sql-playlist Specification

## Purpose
The SQL-type playlist preview in the API. The Recipes SQL tab was removed (design-account-pages): SQL lives on Dig Deep, whose results add songs to the in-app playlist directly.

## Requirements

### Requirement: Hosted site runs only pre-defined queries
On the hosted site a SQL-type preview SHALL run only a pre-defined query by name. Typed SQL, or an unknown query name, SHALL be refused with 403 `refused` and "This DJ doesn't take requests." A pre-defined preview counts toward the visitor's heavy-request limit.

#### Scenario: Visitor previews a pre-defined query
- **WHEN** a hosted visitor previews a pre-defined query by name
- **THEN** the preview comes back

#### Scenario: Visitor sends typed SQL
- **WHEN** a hosted visitor sends a SQL-type preview with typed SQL
- **THEN** the API answers 403 `refused` and nothing runs
