# Tasks

## 1. Development entry and workspace

- [x] 1.1 Write the short `docs/features/react-playground.md` implementation brief using this proposal, including the first browser journey and the preview limits. Check the brief against the Stage 1 acceptance scenarios.
- [x] 1.2 Add the authenticated development page and React navigation entry. Verify discovery from React Learn, denial without a session, and route and navigation exclusion in production.
- [x] 1.3 Compose the shared editor with a working `App.tsx` starter and clearly labeled Preview and Console panels. Update affected UI conventions in `ui-registry.md`. Verify the active theme, keyboard access, and 320 px layout.

## 2. Preview and diagnostics

- [x] 2.1 Extract the React preview adapter from the pilot and connect it to the Playground. Verify an interactive counter and console appear on Run and React Practice still renders on Submit.
- [x] 2.2 Implement immutable snapshots, fresh guest state, and the shared keyboard action. Verify no guest starts before Run, duplicate preparation requests are suppressed, draft edits label earlier output, and rerunning the same source resets the preview.
- [x] 2.3 Enforce the source and displayed diagnostic limits, and handle errors and deadline recovery. Verify an oversized draft, a syntax error, a runtime error, and blocked preview startup all preserve editable source. Verify that the iframe cannot read the application DOM and that preview initialization receives only the captured source and the trusted scaffold.

## 3. Integration review

- [x] 3.1 Review the full signed-in development journey in a browser at desktop and narrow widths, including theme and layout changes, fresh visits, and the existing React Practice and JavaScript Playground journeys. Verify the React Playground produces no account or progress writes.
- [x] 3.2 Run root lint, type checks, relevant tests, and the credential-free production build and smoke checks. Record actual results and remaining limits in the brief, with signed-in development results reported separately.

## 4. Draggable workspace

- [x] 4.1 Use the shared dividers with Preview above Console. Verify pointer and keyboard resizing, saved pane sizes, narrow stacking, and retention of the running preview and logs.
