# Playground saved files

Sign in and use **Save** to name your current draft. Open **Saved files** in
the matching Playground to resume it from another visit or device. Save works
with code that has errors or has never run. Opening a saved file starts with
empty output and waits for Run.

Use Save again to update the file, or **Save a copy** to keep a separate draft.
Confirm before replacing unsaved edits. A failed write or a newer saved revision
leaves your current draft available. Only source and file metadata are stored.
JavaScript saving works anywhere account storage is configured. React saving is
available through its development Playground.

The first browser slice saves an unrun draft, reloads, reopens it, and verifies
that nothing ran. The server checks Neon identity and owner, accepted input,
origin, duplicate creation retries, and revision conflicts.

## Verification

- Applied the additive migration to the isolated Neon development branch and
  verified that Prisma reports the schema current.
- Signed-in Chromium verified Save and reopen without execution at 320 px for
  both Playgrounds, focus restoration, first-save retry idempotence, conflict
  recovery, and saving a separate copy. A simulated failed save kept the name
  and source, and retry reused the original creation ID.
- Server tests verified session and origin checks, exact source whitespace,
  ownership, input bounds, and uncached responses. The credential-free
  production build, 75 public browser checks, and 809 Vitest tests passed.
