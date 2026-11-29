# Proposal

## Why

JavaScript Playground gives learners a place to try their own code. React learners need the same scratchpad experience with an interactive component preview and a console, independent of the authored React Practice exercise.

## What Changes

- Add an authenticated **Playground** link under React and a page at `/react/playground` for a development-only MVP.
- Start with one editable `App.tsx` and a small working counter. **Run** and the existing editor shortcut render the current source in a fresh preview. Keep output associated with the source that produced it, and preserve the draft when a run fails.
- Use the Practice workspace's draggable dividers with the editor on the left and **Preview** above **Console** on the right. Honor the active theme and stack all three panes on narrow screens. Unsaved drafts and results last for the current visit.
- Use the React Practice pilot's preview runtime under its development-only containment policy. Production availability requires a separate runtime decision. Defer additional files, dependency editing, semantic TypeScript checks, and AI Tutor parity.
- Explore **Stage 2** in the design as a separate follow-up. The proposed flow saves named source drafts to the learner's account and reopens them in either Playground. This change's spec and tasks cover Stage 1.

## Capabilities

### New Capabilities

- `react-playground` covers authenticated React scratchpad access, explicit snapshot execution, interactive preview, diagnostics, and visit-only drafts.

### Modified Capabilities

## Impact

Compose a new React subject page with the shared navigation, CodeMirror editor, and Playground panels. Extract the reusable portions of the existing React preview while keeping exercise content and tutor behavior in React Practice. Stage 1 uses the existing Sandpack dependency and needs no new execution endpoint or database migration.
