# Design

## Context

The homepage has an independent hero and the root layout normally shows a global header on internal routes. About is public and needs navigation specific to its document.

## Goals / Non-Goals

Use the reference's sidebar and reading column with the Code Atlas theme. This first slice uses a small set of static sections and a simple learner flow. Expandable diagrams and a content management system are outside this slice.

## Decisions

- Use a page-owned rail with a Code Atlas link back home. A global header would duplicate navigation on a short public page.
- Use native anchors and matching heading IDs. The browser handles deep links, keyboard navigation, and history without a client widget.
- Share the ordered section labels and IDs between the rail and headings. Keep the main column readable at wide widths and let the links wrap above it at narrow widths.
- Register `/about` with the existing auth proxy public routes. The page uses authored content and needs no account data.

## Risks / Trade-offs

Direct fragment links can reach a heading in a short final section near the end of the page. Browser review checks that the target is visible and the rail stays reachable.
