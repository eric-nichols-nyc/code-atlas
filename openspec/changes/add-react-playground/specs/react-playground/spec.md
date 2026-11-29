# React Playground Spec Delta

## Purpose

Give React learners a scratchpad for editing and manually running a component with an interactive preview and console.

## ADDED Requirements

### Requirement: Learners can open React Playground in development

The React subject navigation SHALL link to `/react/playground` in development. The page SHALL verify a learner session before showing one editable `App.tsx` with working starter code. Production SHALL hide the link and deny direct access to the workspace.

#### Scenario: Open from React Learn

- **WHEN** a signed-in learner opens Playground from React Learn in development
- **THEN** the editor contains the starter counter, Playground is the current navigation item, and the preview awaits the first Run

#### Scenario: Open without access

- **WHEN** a visitor tries to open Playground without a verified learner session
- **THEN** the page shows the applicable sign-in or authentication setup flow without mounting the workspace

#### Scenario: Open in production

- **WHEN** a learner visits React Learn or opens `/react/playground` in a production build
- **THEN** React navigation omits Playground and the direct route shows that the workspace is unavailable

### Requirement: Run renders an isolated snapshot

Run and the editor's platform shortcut SHALL capture the current `App.tsx` in a fresh preview. The workspace SHALL accept one run at a time while the preview prepares. The preview SHALL have independent guest state in a separate browser origin, without Code Atlas credentials, private data, or access to the application's DOM.

#### Scenario: Run and interact with the starter

- **WHEN** the learner selects Run and uses the counter in Preview
- **THEN** the counter responds and Console displays logs from that run

#### Scenario: Rerun by keyboard

- **WHEN** the learner runs the same source again with Ctrl/Command+Enter
- **THEN** the preview starts with fresh component state and Console belongs to the new run

#### Scenario: Edit while the preview prepares

- **WHEN** the learner edits the draft after selecting Run and attempts another Run while the preview is preparing
- **THEN** only the captured source is rendered and the learner sees that the output is from the previous draft

### Requirement: Diagnostics leave the draft available

The workspace SHALL show preparation, readiness and recoverable failures. Input, console, and diagnostics SHALL be bounded. A run failure SHALL preserve the editor contents and allow a fresh Run. The workspace SHALL explain that the preview transpiles TypeScript without semantic type checking.

#### Scenario: Correct an error

- **WHEN** a run encounters a syntax or runtime error
- **THEN** the workspace shows a diagnostic and the learner can edit and rerun the same draft

#### Scenario: Recover from an unavailable preview

- **WHEN** the preview service fails to connect before its deadline
- **THEN** the learner sees an unavailable state and can retry without recovering the draft from elsewhere

#### Scenario: Run oversized source

- **WHEN** the learner selects Run with source that exceeds the input limit
- **THEN** the workspace explains the limit, keeps the draft editable, and does not start a guest for that attempt

### Requirement: Workspace state lasts for the visit

On desktop, the editor SHALL sit beside Preview and Console, stacked in that order. Pointer and keyboard dividers SHALL resize both splits, and the browser SHALL remember the chosen sizes. On narrow screens the three panes SHALL stack without page overflow. Theme and layout changes SHALL preserve the editor, undo history, and running output. Unsaved draft, preview, and console SHALL last for the current visit.

#### Scenario: Resize while a preview runs

- **WHEN** the learner resizes either desktop divider, changes theme, or switches to a 320-pixel viewport
- **THEN** the editor draft, active preview, and console logs remain available and the page has no horizontal overflow

#### Scenario: Start a new visit

- **WHEN** the learner reloads or leaves and returns to Playground
- **THEN** the editor starts with the starter and output awaits the first Run
