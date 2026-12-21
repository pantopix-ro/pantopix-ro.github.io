---
title: "Finding the right product in the field: a product navigator for sales teams"
category: Frontend development
badge: NAV
summary: A fast, filterable product navigator that works on phone, tablet and desktop, with Excel export.
author: Anuța Rad
readTime: 5
order: 5
draft: true
link: /insights-anuta-rad-navigator
linkLabel: Read the article →
review: "Still open from the design: add a concrete figure to The result (product groups covered or sales users)."
kicker: From our projects · Interview with Anuța Rad
lede: Why technical product portfolios are hard to navigate on mobile, and how we built a fast, filterable product navigator for a manufacturer’s sales teams.
role: Frontend Developer
photo: /team/individual/anuta.jpg
heroPhoto: /team/portraits/anuta.webp
authorBio: Frontend developer at Pantopix RO. Built the frontend of the product navigator for the client’s sales teams.
ctaTitle: Free audit
ctaText: Do you have a product portal or app that your teams struggle to use on a phone or tablet? With our free audit, we review Product and UX and tell you where time gets lost and what’s worth changing first.
checklist:
  title: Questions to ask about your own product navigator
  intro: "You don’t need a full audit to spot the first problems. Open your product portal on a phone and ask:"
  items:
    - How long does it take to find a specific product, in a specific regional variant?
    - Do filters look and work the same across all product groups?
    - How long does it take your team to add a new filter?
    - Are units, formats and missing values shown consistently?
    - Can a salesperson read your comparison tables on a phone?
    - Can users take a product selection with them, for example as an Excel export?
faq:
  - q: What is a product navigator?
    a: A tool that helps users find, filter and compare products in a large catalog. For sales teams, it often includes prices and a way to export a selection.
  - q: How do you make technical product filters work on mobile?
    a: Use a small set of filter types, such as sliders, checkboxes and segmented buttons, designed for touch, and reuse them across product groups so users learn them once.
  - q: Should a product portal use the company’s design system?
    a: Yes, if one exists. It keeps the portal consistent with other tools. Plan for the migration to break small details, and check every page.
  - q: How long does a portal and UX review take?
    a: "An initial review fits into our free audit: about five working days of analysis, followed by a report with prioritized recommendations."
---

Industrial manufacturers often have the product data they need. The problem is getting to it at the right moment. A salesperson in front of a customer needs the right product, in the right regional variant, with the right price, in seconds. A catalog built for desktop, or a filter that only an engineer understands, doesn’t help there.

This article walks through how we approached that problem for a large industrial manufacturer: why technical portfolios are hard to navigate, what we built for their sales teams, how we kept the filters consistent, and what any team with a complex catalog can check on its own.

## Why technical portfolios are hard to navigate

A technical product is defined by many properties: dimensions, performance values, connections, certifications. Each product group has its own set. Regional variants multiply the number of products and add their own differences.

For navigation, this creates three problems. Filters have to work with very different properties across product groups. Technical values come with units, formats and gaps that a generic interface doesn’t handle well. And the comparison tables that make sense on a desktop screen become hard to read on a phone.

Sales teams feel this most, because they often work away from a desk. If finding a product takes too long on a tablet, they go back to PDFs, spreadsheets or a call to a colleague.

## What the client’s sales teams needed

The client has a large, very technical product portfolio with many regional variants. Their sales teams needed three things:

**Speed.** A fast way to find the right product across many product groups.

**Comparison and export.** The ability to compare products and take a selection with them, for example into a quote.

**Any device.** The same navigator on phone, tablet and desktop.

## One filter pattern, reused everywhere

With many product groups, the easy path is to build each group’s filters separately. It’s fast at first. Over time, every group looks and behaves a little differently, and every new filter is a small project.

We chose to build the filter pattern once and reuse it across all product groups. The same building blocks, sliders, checkboxes and segmented buttons, cover the different kinds of technical properties. This takes more thought at the start, but it pays off with every product group that follows.

## What we built

### 1. Mobile and tablet design for all main pages

Every main page of the navigator got a mobile and a tablet design, so sales teams can use it wherever they work, not only at a desk.

### 2. Filters, search and navigation

Product filters with sliders, checkboxes and segmented buttons work across many product groups. Search, multi-level tile navigation and a curtain menu give different ways in: direct search for those who know what they want, and guided navigation for those who are exploring.

### 3. Prices and Excel export

Prices are displayed based on the publication price tags, so the navigator shows the right price for the context. Selected products can be exported directly to Excel.

### 4. Migration to the client’s design system

The interface was moved to the client’s design system, so the navigator looks and behaves like the rest of the client’s digital tools.

## How we worked

**A modern frontend stack.** The navigator is built in SvelteKit (Svelte 5), with TypeScript and Tailwind CSS.

**Patterns before pages.** The filter pattern was built once and reused, so new product groups follow the same rules.

**Automated quality checks.** Vitest and Cypress cover the code with automated tests, and SonarQube analyses code quality.

**Review on every change.** Every pull request goes through code review before it is merged.

## The result

The navigator works on mobile, tablet and desktop. Filters are consistent across product groups and quick to add: a new filter now takes hours, not days. Sales teams can export selected products directly to Excel.

> Build a pattern once and reuse it.

## What we learned

**Build a pattern once and reuse it.** The reusable filter pattern is the reason new filters take hours instead of days.

**Technical data needs explicit handling.** Units, formats and missing values have to be handled on purpose. Otherwise, the same value looks different from one product to the next, or a gap breaks a filter.

**Design system migrations break small things everywhere.** Moving to a design system changes many small details at once. The only safe approach is to check every page. Data-heavy tables, which are hard on mobile anyway, need the most attention.
