import { expect, test } from "@playwright/test";

test("visitors can open About and navigate its sections by keyboard", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "About", exact: true }).click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(
    page.getByRole("heading", { name: "About Code Atlas" }),
  ).toBeVisible();

  const navigation = page.getByRole("navigation", { name: "On this page" });
  const entries = await navigation.getByRole("link").evaluateAll((links) =>
    links.map((link) => {
      const href = link.getAttribute("href");
      return {
        href,
        targetsHeading: href?.startsWith("#")
          ? document.getElementById(href.slice(1))?.matches("h1, h2")
          : false,
      };
    }),
  );
  expect(entries).toEqual([
    { href: "#overview", targetsHeading: true },
    { href: "#why-i-built-it", targetsHeading: true },
    { href: "#openspec", targetsHeading: true },
    { href: "#learner-flow", targetsHeading: true },
    { href: "#faq", targetsHeading: true },
  ]);

  const story = navigation.getByRole("link", { name: "Why I built it" });
  await story.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/about#why-i-built-it$/);
  const storyHeading = page.getByRole("heading", { name: "Why I built it" });
  await expect(storyHeading).toBeInViewport();

  await navigation.getByRole("link", { name: "FAQ" }).click();
  await expect(page).toHaveURL(/\/about#faq$/);
  await expect(page.getByRole("heading", { name: "FAQ" })).toBeInViewport();
  await expect(navigation).toBeInViewport();
  await page.goBack();
  await expect(page).toHaveURL(/\/about#why-i-built-it$/);
  await expect(storyHeading).toBeInViewport();

  await page.getByRole("link", { name: "Code Atlas home" }).click();
  await expect(
    page.getByRole("link", { name: "Start practicing" }),
  ).toBeVisible();
});

test("About deep links work on narrow screens", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto("/about#openspec");
  await expect(
    page.getByRole("heading", { name: "Exploring with OpenSpec" }),
  ).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );

  const navigation = page.getByRole("navigation", { name: "On this page" });
  await navigation.getByRole("link", { name: "Overview" }).click();
  await expect(page).toHaveURL(/\/about#overview$/);
  await expect(
    page.getByRole("heading", { name: "About Code Atlas" }),
  ).toBeInViewport();
});
