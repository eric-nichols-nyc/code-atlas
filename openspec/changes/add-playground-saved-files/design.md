# Design

Share the header actions and dialogs between JavaScript and React Playground.
Capture the live editor snapshot on Save. Keep the saved revision, the baseline
source and the current draft separate. Reopening a file replaces the editor
session and clears its output while leaving the runtime idle.

Use one owner-scoped Postgres table with an account and UUID composite key.
The client reuses the proposed ID on first-save retries. The server atomically
updates an existing item only if the expected revision still matches. An
identical retry of an already committed update can acknowledge that saved
revision. List files by runtime with paginated metadata. Read source only when
opening an item.

Use the existing Neon session and origin boundary, private uncached responses,
bounded JSON parsing and a server-only account service. Store the name, kind,
source, timestamp and revision. Apply the additive migration first on the
isolated Neon development branch. Existing scratchpads need no backfill.
