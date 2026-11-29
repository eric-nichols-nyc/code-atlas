# React Playground

**Outcome** — Open Playground from React Learn in development, run the starter
`App.tsx`, click its counter, and inspect the logs in Console.

The signed-in workspace uses the Practice workspace's draggable dividers.
On desktop, `App.tsx` defaults to two-thirds of the width, with Preview
always above Console in the right column. Both dividers work with a pointer
and the keyboard and remember their sizes in the current browser. Narrow
screens stack the editor, preview, and console in that order.

Run or Ctrl/Command+Enter captures the current draft. Each run starts with
fresh component state. Editing keeps the last preview visible and identifies
its source as an earlier draft. Resizing and switching layouts preserve the
draft, preview state, and logs. Errors leave the editor available for correction
and another Run.

The development preview uses a separate-origin Sandpack frame and its pinned
React scaffold. The workspace accepts one 32 KiB UTF-8 source file and one
preparation at a time, caps displayed diagnostics and logs, and ends the
preparation wait after 30 seconds. The guest lacks enforced CPU, memory, stack,
execution time, and network budgets. Production keeps the route unavailable.
Preview transpiles TypeScript. Unsaved drafts and output last for the visit.
Use [Playground saved files](playground-saved-files.md) to keep named source.

See the [OpenSpec checklist](../../openspec/changes/add-react-playground/tasks.md)
for access, execution, and responsive acceptance checks.

## Verification

### Draggable layout

- Signed-in Chromium verified both pointer dividers and keyboard resizing,
  including dragging across the live iframe. It confirmed split sizes persist
  after resizing the viewport and reloading, and that the running preview and
  console survive the switch to the stacked layout at 320 px.
- All seven focused browser checks passed, including saved files and timeout
  recovery. Lint, typecheck, and the credential-free build passed.

### Initial implementation

- Signed-in development review covered explicit Run, interactive preview, bounded
  diagnostics, source snapshot isolation, timeout and retry, theme and tab
  changes, and fresh visits. The desktop preview fills its pane. The 320 px view
  stacks editor and output and keeps the React navigation on one row.
- React Practice Submit and JavaScript Playground Run passed separate review.
  Playground Run produced no account or progress writes.
- Lint, typecheck, 809 Vitest tests, the credential-free build, and 75 production
  browser checks passed. The production suite verified that the React Playground
  page and navigation are unavailable.
