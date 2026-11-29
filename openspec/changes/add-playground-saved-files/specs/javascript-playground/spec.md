# JavaScript Playground Spec Delta

## MODIFIED Requirements

### Requirement: Preserve drafts and report honest output

Playground SHALL retain the draft and latest output during the visit and communicate failures without discarding source. A pending run SHALL prevent overlap. Output from a different source snapshot SHALL be identified as coming from the last run. The learner SHALL be able to explicitly reopen privately saved source.

#### Scenario: Edit during or after a run

- **WHEN** the learner changes the draft while it is running or after it completes
- **THEN** the result belongs to the source captured at Run and the console identifies earlier output
- **AND** rerunning the current code replaces the earlier result

#### Scenario: Correct a failed script

- **WHEN** a script produces a syntax error, runtime error, or timeout
- **THEN** the console displays the failure and the learner can correct and rerun the same draft

#### Scenario: Start another visit

- **WHEN** a learner reloads or leaves and returns to Playground
- **THEN** Playground starts with the starter draft and an empty console
- **AND** the learner can explicitly reopen a saved file
