import { expect, test } from "@playwright/test";

test("indents and outdents in the Algorithms editor and can still move focus out", async ({
  page,
}) => {
  await page.goto("/algorithms/practice/maximum-sum-subarray-of-size-k");
  const editor = page.getByRole("textbox", { name: "JavaScript solution" });
  const line = editor.locator(".cm-line");
  await expect(
    page.getByText(/^(Saved to account|Unsaved edits)/),
  ).toBeVisible();
  await editor.fill("return 1;");
  await expect(line).toHaveText("return 1;");

  await page.keyboard.press("Tab");
  expect(await line.textContent()).toBe("  return 1;");
  await expect(editor).toBeFocused();

  await page.keyboard.press("Shift+Tab");
  expect(await line.textContent()).toBe("return 1;");
  await expect(editor).toBeFocused();

  await page.keyboard.press("Escape");
  await page.keyboard.press("Tab");
  await expect(editor).not.toBeFocused();
  await expect(editor).toHaveAccessibleDescription(
    "Esc then Tab to leave editor",
  );
});

test("opens Minimum Size Subarray Sum and runs examples, custom inputs, and private cases", async ({
  page,
}) => {
  const title = "Minimum Size Subarray Sum";
  await page.goto("/algorithms/practice");
  await page.getByRole("tab", { name: "Sliding Window", exact: true }).click();
  const row = page.getByRole("row").filter({ hasText: title });
  await expect(row.getByText("Medium", { exact: true })).toBeVisible();
  await row.getByRole("link", { name: title, exact: true }).click();
  await expect(page).toHaveURL(
    "/algorithms/practice/minimum-size-subarray-sum",
  );
  await expect(page.getByRole("heading", { name: title })).toBeVisible();

  const tabs = page.getByRole("tablist", { name: "Problem workspace" });
  const problemTab = tabs.getByRole("tab", { name: "Problem" });
  const solutionTab = tabs.getByRole("tab", { name: "Solution" });
  await expect(problemTab.locator('svg[aria-hidden="true"]')).toBeVisible();
  await expect(solutionTab.locator('svg[aria-hidden="true"]')).toBeVisible();
  await solutionTab.click();
  const solution = page.getByRole("region", { name: "Problem solution" });
  await expect(solution).toBeVisible();
  await page
    .getByRole("textbox", { name: "JavaScript solution" })
    .fill((await solution.locator("pre").textContent()) ?? "");
  await problemTab.click();
  await expect(page.getByRole("heading", { name: title })).toBeVisible();

  const run = page.getByRole("button", { name: "Run", exact: true });
  await run.click();
  await expect(page.getByText("3/3 tests passed · Run")).toBeVisible();

  await page.getByRole("tab", { name: "Testcase", exact: true }).click();
  const target = page.getByRole("spinbutton", { name: "target =" });
  const nums = page.getByRole("textbox", { name: "nums =" });
  await target.fill("11");
  await nums.fill("[1,2,3,4,6]");
  await run.click();
  await expect(page.getByText("[1,2,3,4,6]", { exact: true })).toBeVisible();
  await expect(page.getByTestId("execution-verdict")).toHaveText("Accepted");

  await page.getByRole("button", { name: "Submit", exact: true }).click();
  await expect(page.getByText("9/9 tests passed · Submit")).toBeVisible();
  await expect(
    page.getByText("Saved to account", { exact: true }),
  ).toBeVisible();
  await page.getByRole("tab", { name: "Hidden case 4 · Passed" }).click();
  await expect(page.getByText("Hidden case passed.")).toBeVisible();

  await page.setViewportSize({ width: 320, height: 900 });
  await expect(page.locator("html")).toHaveAttribute(
    "data-learning-workspace",
    "flow",
  );
  await expect(problemTab).toBeVisible();
  await expect(solutionTab).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
});
