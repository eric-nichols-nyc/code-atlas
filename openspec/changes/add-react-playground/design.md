# Design

## Context

[JavaScript Playground](../../specs/javascript-playground/spec.md) supplies the interaction model. Its QuickJS worker executes scripts without DOM access. The [React Practice pilot](../../../docs/features/react-sandbox.md) supplies the browser preview, TSX transpilation, and console, with a development-only availability rule. The [proposal](proposal.md) scopes this change to the first stage.

## Goals / Non-Goals

Share the editor and preview at their existing boundaries. Keep workspace composition, starter code, and the action label in the calling feature. Stage 1 needs no saved-project abstraction, account writes, or judging integration.

## Decisions

### Stage 1 · React Playground MVP

**Page and editor.** Add an authenticated App Router page under React and gate the page and navigation using the existing development preview availability policy. Reuse the Practice workspace's panel and divider primitives and the JavaScript Playground's CodeMirror session contract. Enable the editor's existing TypeScript and JSX mode. Use a working `App.tsx` counter with the React pilot's pinned React and React DOM dependencies and trusted scaffold. Put **Run** in the editor header. Default to a two-thirds editor on the left with Preview above Console on the right. Keep the guest mounted during resizing and retain this workspace's split proportions separately in the browser.

**Run lifecycle.** Read the exact editor text on **Run** or Ctrl/Command+Enter, validate it, and pass an immutable snapshot plus a run ID to the preview. Mount a fresh guest per Run, including reruns of identical source. Use that ID for status and message handling so a disposed guest cannot update a later result. Suppress duplicate Runs while preparing and release that lock on completion, error, or timeout. Compare the latest captured source with the editor text to label earlier output. Keep the editor state and undo history outside the preview. Start the preview runtime only on the first accepted Run.

**Preview boundary.** Extract the narrow preview adapter from the existing Sandpack pilot. Use its separate-origin sandboxed iframe and restricted browser permissions. Pass only the selected source and trusted scaffold into the frame. Apply proposed limits of 32 KiB of UTF-8 source, one preview per workspace, 100 retained console entries with bounded text, and a 30-second preparation deadline. Use text diagnostics, bounded diagnostic length, and ignore stale messages. These limits apply to the host's inputs, displayed output, and waiting state. The deadline provides recovery from a failed preview startup.

The [Sandpack bundler guide](https://sandpack.codesandbox.io/docs/guides/hosting-the-bundler) describes the hosted and self-hosted iframe options. Hosting the bundler on a controlled origin would change the dependency and deployment model. A production design still needs enforceable guest CPU, memory, stack, wall time, output, concurrency, and network limits. One candidate is a disposable, resource-limited browser service with a prebuilt React runtime, denied outbound access, and an interactive preview channel. Its latency, cost, accessibility, and enforcement need validation in a separate change. Keep the development availability rule for this MVP.

### Stage 2 · Save and reopen files

**Proposed learner flow.** Click **Save**, name the current draft, and see **Saved** when the account write succeeds. Open **Saved files** to resume it in the matching Playground after reload or on another signed-in device. Use **Save** to update it and **Save a copy** to preserve a separate version. Save the current editor contents, including code that has never run or has errors. Opening a file loads its source and clears the prior preview or console. The learner can then choose **Run**. Prompt before replacing a draft with unsaved changes. Rename and delete can follow the first Save → reopen slice.

**Storage choices.**

- Account save in Neon keeps private named files available in Code Atlas across signed-in devices. This is the follow-up design.
- Download gives the learner a portable `.js` or `.tsx` file. A TSX source download needs a React project to run. Download can ship separately and requires no database.
- IndexedDB reopens drafts on the same browser profile and origin. Browser storage clearing or eviction can remove them. [Browser storage rules](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)

**Account data and API.** Add one Prisma `PlaygroundFile` model owned by the existing `User`, with a stable ID, title, runtime kind, source text, revision, and created/updated timestamps. Derive the initial filename from the runtime kind. Version the React scaffold if it will evolve independently of saved source. Follow the [Personal Notes](../../../docs/features/personal-problem-notes.md) pattern for authenticated, private account storage. A collection endpoint under `/api/playground/files` lists metadata and creates a file. An item endpoint opens and updates a file by ID. Add rename and deletion when those controls ship. The handler verifies Neon identity and derives the owner, enforces same-origin mutations and title/source/request bounds, and calls a server-only service that opens the database at request time. Scope every item lookup and mutation to the verified owner and return the same missing response for unknown and other-account IDs. Use private, uncached responses. Use an additive migration and check it on a Neon development branch. Persist source and metadata only. JavaScript saving can ship without a React production preview.

**Consistency and recovery.** Save captures an editor snapshot independent of Run. A delayed success only marks that snapshot saved, so edits made while it was in flight remain unsaved. Use an atomic revision check on updates so a second device cannot silently overwrite newer source. On a conflict, retain local text and offer to reopen the latest saved version or save a copy. Make first-save retries idempotent, and retain the draft on network, authentication, or validation failure. The account store returns source to the editor. The preview receives source only on an explicit Run.

**Follow-up acceptance.** Demonstrate Save and reopen of an unrun draft across sessions for each available Playground. Verify exact source retention, no automatic execution, owner isolation, and recoverable failed or competing saves. The follow-up can add a shared saved-files capability and revise JavaScript Playground's new-visit scenario to allow opening a saved file. The default scratchpad visit can still start with starter code.

## Risks / Trade-offs

- The pilot's hosted preview depends on connectivity and has no enforced guest CPU, memory, stack, execution wall-time, or network egress budgets. Guest scripts can make the browser unresponsive. Keep access development-only and use bounded browser cases for review.
- Preview reuse can accidentally change React Practice's Submit, tutor, or tab behavior. Keep the extraction scoped to preview rendering and verify both entry points with the existing development browser suite.
- Account sync and local file export solve different goals. The follow-up assumes saving means a named file inside Code Atlas, with export as an independent option.

## Migration Plan

Stage 1 needs no schema migration and ships only through the development route. If the slice is withdrawn, remove the page and navigation entry together. Create a separate OpenSpec change before implementing Stage 2.
