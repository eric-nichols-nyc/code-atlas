# Project About

## Purpose

Help visitors understand Code Atlas, the story behind it, and how to start using it.

## ADDED Requirements

### Requirement: Public About page

The homepage SHALL link to `/about`, where visitors can read about Code Atlas, the author's motivation, the OpenSpec exploration workflow with feature examples, a learner flow, and brief FAQs. The page SHALL be available without signing in.

#### Scenario: Open About as a visitor

- **WHEN** a signed-out visitor selects About on the homepage
- **THEN** the About page opens with the overview and section navigation
- **AND** the visitor can return to the homepage

### Requirement: Link directly to About sections

About SHALL offer a sidebar of same-page links on desktop and place the links above the content on narrow screens. Each link SHALL target a unique, shareable URL fragment.

#### Scenario: Navigate using the sidebar

- **WHEN** a visitor selects an About section link
- **THEN** the URL records the section fragment and the corresponding heading comes into view

#### Scenario: Follow a direct link on a narrow screen

- **WHEN** a visitor opens a URL for an About section on a narrow screen
- **THEN** the section heading is in view and the page fits the viewport width
