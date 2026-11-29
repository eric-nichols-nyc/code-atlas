# Playground Saved Files Spec Delta

## Purpose

Keep named JavaScript and React Playground source private and available across signed-in visits.

## ADDED Requirements

### Requirement: Learners can save and reopen source

Available Playgrounds SHALL offer Save and Saved files in the page header. The learner SHALL be able to name a new file, update it, and save a copy. A save SHALL capture current editor source. Opening a file SHALL load its source in the matching workspace, clear earlier output, and wait for explicit Run.

#### Scenario: Save unrun source and reopen it

- **WHEN** a learner saves an unrun draft and returns in a signed-in session
- **THEN** the named file is available and opens with its saved source and empty output

#### Scenario: Protect an unsaved draft

- **WHEN** the learner opens another file while the editor has unsaved changes
- **THEN** the workspace asks for confirmation before replacing the draft

### Requirement: Saves preserve edits and respect revisions

The workspace SHALL only mark the confirmed snapshot saved. Failed writes and revision conflicts SHALL preserve the live draft. A conflict SHALL allow the learner to reopen the latest copy or save the draft as a new file.

#### Scenario: Competing updates

- **WHEN** another session saves a newer revision before a learner saves their draft
- **THEN** the newer saved source is kept and the learner's draft remains available

### Requirement: Files are private to the verified account

Every request SHALL verify the learner session and scope persistence to that account. Mutations SHALL validate the origin and bound the payload. An inaccessible or unknown ID SHALL use the same missing response. File responses SHALL be uncached.

#### Scenario: Access another learner's file

- **WHEN** a learner requests or updates the ID of a file outside their account
- **THEN** the server returns the same missing response as for an unknown ID and makes no changes
