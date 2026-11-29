# Proposal

## Why

A Playground draft currently disappears on reload. Learners need a way to keep a named experiment and pick it up on another signed-in device.

## What Changes

- Add **Saved files** and **Save** to the JavaScript and development React Playground headers.
- Save the current source, reopen it in the matching workspace, update a saved file, and save a copy.
- Preserve edits on failed requests and revision conflicts. Require confirmation before an open replaces unsaved work.

## Capabilities

### New Capabilities

- `playground-saved-files` provides private, explicit account storage for Playground source.

### Modified Capabilities

- `javascript-playground` keeps a fresh starter on default visits and allows saved source to be explicitly reopened. Run still has no account writes.

## Impact

Add a Prisma model and migration, protected App Router file endpoints, and shared header controls. React availability follows the development preview policy from `add-react-playground`.
