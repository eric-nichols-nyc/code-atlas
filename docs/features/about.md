# About Code Atlas

Visitors can open About from the landing page and read what Code Atlas is, why it was built, how the author explores and builds features using OpenSpec and Codex, and how to get started.

The first slice pairs a desktop sidebar with one reading column. On narrow screens the same section links appear above the content. Each heading has a native URL fragment. The page shares the app theme and works without a session or database credentials. Richer diagrams and additional case studies can be added later.

The [OpenSpec change](../../openspec/changes/add-about-page/proposal.md) tracks scope, acceptance scenarios, and tasks. Review the journey from the homepage to About, direct fragment loads and browser history, and the same links on a narrow screen.

## Verification

- Reviewed the page in Chromium at 1440 px and 320 px. With auth configured, a signed-out visitor could open About while Dashboard redirected to sign-in.
- All seven production Playwright checks for About and the landing page passed with credentials disabled. They covered the homepage entry, native anchors, keyboard activation, browser history, and a narrow deep link.
- Strict OpenSpec validation, lint, typecheck, a credential-free production build, and all 809 Vitest tests passed.
