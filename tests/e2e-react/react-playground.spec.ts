import { expect, type Locator, type Page, test } from "@playwright/test";

const route = "/react/playground";
const editor = (page: Page) =>
  page.getByRole("textbox", { name: "React TypeScript source", exact: true });
const frame = (page: Page) =>
  page.frameLocator('iframe[title="React live preview"]');
const run = (page: Page) =>
  page.getByRole("button", { name: "Run", exact: true });

async function bounds(locator: Locator) {
  const box = await locator.boundingBox();
  if (!box) throw new Error("Expected a visible workspace pane or divider.");
  return box;
}

async function drag(
  page: Page,
  divider: Locator,
  xDelta: number,
  yDelta: number,
) {
  const { x, y, width, height } = await bounds(divider);
  const centerX = x + width / 2;
  const centerY = y + height / 2;
  await page.mouse.move(centerX, centerY);
  await page.mouse.down();
  await page.mouse.move(centerX + xDelta, centerY + yDelta, { steps: 8 });
  await page.mouse.up();
}

async function edit(page: Page, code: string) {
  await editor(page).click();
  await editor(page).press("ControlOrMeta+a");
  await page.keyboard.insertText(code);
}

test("runs a fresh counter snapshot and keeps the editor and preview through layout changes", async ({
  page,
}) => {
  const accountWrites: string[] = [];
  page.on("request", (request) => {
    if (
      request.method() !== "GET" &&
      /\/api\/(me|problems|playground)/.test(request.url())
    )
      accountWrites.push(request.url());
  });
  await page.goto("/react/learn");
  await page.getByRole("link", { name: "Playground", exact: true }).click();
  await expect(page).toHaveURL(route);
  await expect(page.getByRole("link", { name: "Playground" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect(editor(page)).toContainText("useState(0)");
  await expect(page.getByTitle("React live preview")).toHaveCount(0);
  const sourcePane = page.getByRole("region", { name: "App.tsx", exact: true });
  const previewPane = page.getByRole("region", {
    name: "Preview",
    exact: true,
  });
  const consolePane = page.getByRole("region", {
    name: "Console",
    exact: true,
  });
  const columns = page.getByRole("separator", {
    name: "Resize editor and output",
  });
  const rows = page.getByRole("separator", {
    name: "Resize preview and console",
  });
  expect(
    (await bounds(sourcePane)).width / (await bounds(previewPane)).width,
  ).toBeCloseTo(2, 1);
  expect((await bounds(consolePane)).y).toBeGreaterThan(
    (await bounds(previewPane)).y,
  );
  await run(page).click();
  await expect(
    frame(page).getByRole("button", { name: "Count: 0" }),
  ).toBeVisible({ timeout: 30_000 });
  expect(
    (await bounds(page.getByTitle("React live preview"))).height,
  ).toBeGreaterThan((await bounds(previewPane)).height * 0.7);
  await frame(page).getByRole("button", { name: "Count: 0" }).click();
  const countLog = consolePane.getByText(/Count:.*1/);
  await expect(countLog).toBeVisible();
  const initialColumn = (await bounds(columns)).x;
  await drag(page, columns, 55, 0);
  await expect
    .poll(async () => (await bounds(columns)).x)
    .toBeGreaterThan(initialColumn + 35);
  const initialRow = (await bounds(rows)).y;
  await drag(page, rows, 0, -35);
  await expect
    .poll(async () => (await bounds(rows)).y)
    .toBeLessThan(initialRow - 20);
  const draggedRow = (await bounds(rows)).y;
  await rows.press("ArrowDown");
  await expect
    .poll(async () => (await bounds(rows)).y)
    .toBeGreaterThan(draggedRow);
  const columnPosition = (await bounds(columns)).x;
  const rowPosition = (await bounds(rows)).y;
  await page.getByRole("button", { name: "Change theme" }).click();
  await page.getByRole("menuitemradio", { name: "Dark", exact: true }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect(countLog).toBeVisible();
  await page.setViewportSize({ width: 320, height: 850 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  await expect
    .poll(async () => {
      const bounds = await Promise.all(
        ["Learn", "Practice", "Playground"].map((name) =>
          page.getByRole("link", { name, exact: true }).boundingBox(),
        ),
      );
      return new Set(bounds.map((box) => box?.y)).size;
    })
    .toBe(1);
  await expect(columns).toHaveCount(0);
  await expect(rows).toHaveCount(0);
  expect((await bounds(sourcePane)).y).toBeLessThan(
    (await bounds(previewPane)).y,
  );
  expect((await bounds(previewPane)).y).toBeLessThan(
    (await bounds(consolePane)).y,
  );
  await expect(countLog).toBeVisible();
  await expect(
    frame(page).getByRole("button", { name: "Count: 1" }),
  ).toBeVisible();
  await editor(page).press("ControlOrMeta+Enter");
  await expect(
    frame(page).getByRole("button", { name: "Count: 0" }),
  ).toBeVisible({ timeout: 30_000 });
  await page.setViewportSize({ width: 1280, height: 720 });
  await expect
    .poll(async () => Math.abs((await bounds(columns)).x - columnPosition))
    .toBeLessThan(2);
  await expect
    .poll(async () => Math.abs((await bounds(rows)).y - rowPosition))
    .toBeLessThan(2);
  await page.reload();
  await expect(editor(page)).toContainText("useState(0)");
  await expect(page.getByTitle("React live preview")).toHaveCount(0);
  expect(Math.abs((await bounds(columns)).x - columnPosition)).toBeLessThan(2);
  expect(Math.abs((await bounds(rows)).y - rowPosition)).toBeLessThan(2);
  expect(accountWrites).toEqual([]);
});

test("blocks overlapping runs and preserves source after input, syntax and runtime errors", async ({
  page,
}) => {
  await page.goto(route);
  const first =
    "export default function App() { return <p>First snapshot</p> }";
  await edit(page, first);
  await run(page).click();
  await expect(run(page)).toHaveAttribute("aria-disabled", "true");
  await edit(
    page,
    "export default function App() { return <p>Later draft</p> }",
  );
  await expect(page.getByText("Output is from your last run.")).toBeVisible();
  await expect(frame(page).getByText("First snapshot")).toBeVisible({
    timeout: 30_000,
  });
  const guest = page
    .frames()
    .find((candidate) => candidate.url().includes("sandpack.codesandbox.io"));
  expect(
    await guest?.evaluate(() => {
      try {
        void window.parent.document.title;
        return false;
      } catch {
        return true;
      }
    }),
  ).toBe(true);

  await edit(page, "é".repeat(16_385));
  await run(page).click();
  await expect(
    page.getByRole("alert").filter({ hasText: "32 KiB" }),
  ).toBeVisible();
  await expect(frame(page).getByText("First snapshot")).toBeVisible();
  await edit(page, "export default function App() { return <p> }");
  await run(page).click();
  await expect(page.getByText("Preview error.")).toBeVisible({
    timeout: 30_000,
  });
  await expect(editor(page)).toContainText("return <p>");
  await edit(
    page,
    'export default function App() { throw new Error("broken preview") }',
  );
  await run(page).click();
  await expect(
    page.getByRole("alert").filter({ hasText: "broken preview" }),
  ).toBeVisible({ timeout: 30_000 });
  await edit(page, first);
  await run(page).click();
  await expect(frame(page).getByText("First snapshot")).toBeVisible({
    timeout: 30_000,
  });
});

test.describe("preview recovery", () => {
  test.use({ serviceWorkers: "block" });

  test("times out an unavailable preview and retries the retained draft", async ({
    page,
    context,
  }) => {
    await page.goto(route);
    await edit(
      page,
      "export default function App() { return <p>Retry me</p> }",
    );
    await context.setOffline(true);
    await run(page).click();
    await expect(page.getByText("Preview unavailable.")).toBeVisible({
      timeout: 35_000,
    });
    await expect(editor(page)).toContainText("Retry me");
    await expect(page.getByTitle("React live preview")).toHaveCount(0);
    await context.setOffline(false);
    await run(page).click();
    await expect(frame(page).getByText("Retry me")).toBeVisible({
      timeout: 30_000,
    });
  });
});

for (const { path, label, source } of [
  {
    path: "/react/playground",
    label: "React TypeScript source",
    source: "export default function App() { return <p>Saved React</p> }",
  },
  {
    path: "/javascript/playground",
    label: "JavaScript source",
    source: 'console.log("Saved JavaScript")',
  },
]) {
  test(`saves and reopens code without running it at ${path}`, async ({
    page,
  }) => {
    const title = `E2E draft ${Date.now()} ${label}`;
    const sourceEditor = page.getByRole("textbox", {
      name: label,
      exact: true,
    });
    await page.goto(path);
    await sourceEditor.click();
    await sourceEditor.press("ControlOrMeta+a");
    await page.keyboard.insertText(source);
    await page.setViewportSize({ width: 320, height: 850 });
    await page.getByRole("button", { name: "Save", exact: true }).click();
    const save = page.getByRole("dialog", { name: "Save file" });
    await save.getByRole("textbox", { name: "Name" }).fill(title);
    await save.getByRole("button", { name: "Save", exact: true }).click();
    await expect(
      page.getByText(`${title} · Saved to your account`),
    ).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(320);
    await page.reload();
    await expect(sourceEditor).not.toContainText(source);
    await page
      .getByRole("button", { name: "Saved files", exact: true })
      .click();
    await page
      .getByRole("dialog", { name: "Saved files" })
      .getByRole("button", { name: title, exact: true })
      .click();
    await expect(sourceEditor).toContainText(source);
    await expect(
      page.getByRole("button", { name: "Saved files" }),
    ).toBeFocused();
    await expect(page.getByTitle("React live preview")).toHaveCount(0);
    await expect(
      page.getByText("Saved JavaScript", { exact: true }),
    ).toHaveCount(0);
  });
}

test("keeps unsaved work on a conflicting update and saves a separate copy", async ({
  page,
}) => {
  const original = `E2E conflict ${Date.now()}`;
  const id = crypto.randomUUID();
  await page.goto(route);
  const origin = new URL(page.url()).origin;
  const endpoint = "/api/playground/files";
  const fileEndpoint = `${endpoint}/${id}`;
  const createBody = {
    id,
    runtime: "react",
    title: original,
    source: "original draft",
  };
  const first = await page.request.post(endpoint, {
    headers: { origin },
    data: createBody,
  });
  expect(first.ok(), await first.text()).toBe(true);
  const duplicate = await page.request.post(endpoint, {
    headers: { origin },
    data: { ...createBody, source: "duplicate attempt" },
  });
  expect((await duplicate.json()).source).toBe("original draft");

  await page.getByRole("button", { name: "Saved files", exact: true }).click();
  await page.getByRole("button", { name: original, exact: true }).click();
  await expect(editor(page)).toContainText("original draft");
  const newest = await page.request.put(fileEndpoint, {
    headers: { origin },
    data: { revision: 1, source: "newer remote source" },
  });
  expect(newest.ok(), await newest.text()).toBe(true);
  await edit(page, "keep my local draft");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(
    page.getByRole("alert").filter({ hasText: "A newer revision was saved." }),
  ).toBeVisible();
  await expect(editor(page)).toContainText("keep my local draft");
  await page.getByRole("button", { name: "Open latest", exact: true }).click();
  await expect(
    page.getByRole("dialog", { name: "Open saved file?" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Saved files", exact: true }).click();
  await page
    .getByRole("dialog", { name: "Saved files" })
    .getByRole("button", { name: "Save a copy" })
    .click();
  const copy = page.getByRole("dialog", { name: "Save a copy" });
  await copy.getByRole("button", { name: "Save", exact: true }).click();
  await expect(
    page.getByText(`${original} copy · Saved to your account`),
  ).toBeVisible();
  expect((await (await page.request.get(fileEndpoint)).json()).source).toBe(
    "newer remote source",
  );
});
