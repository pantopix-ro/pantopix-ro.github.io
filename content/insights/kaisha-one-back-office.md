---
title: "One back office instead of five tools: building Kaisha with e-Factura built in"
category: Our product
badge: KAISHA
summary: Invoicing with e-Factura, time tracking and people in one app for small Romanian companies.
author: Bogdan Rad
readTime: 5
order: 3
draft: true
link: /insights-bogdan-rad-interview-kaisha
linkLabel: Read the article →
review: "Author name fixed from 'Bogndan Rad'. Still open from the design: add a concrete figure to The result (companies using Kaisha or invoices sent through e-Factura)."
kicker: From our projects · Interview with Bogdan Rad
lede: "Why small Romanian companies end up with too many tools, and how we built Kaisha: e-Factura invoicing, time tracking and people in one app."
role: Developer & CEO
photo: /team/individual/bogdan.jpg
heroPhoto: /team/portraits/bogdan.webp
authorBio: Developer & CEO at Pantopix RO. Works on Kaisha, including the e-Factura integration.
ctaTitle: Try Kaisha
ctaText: Still using separate tools for invoicing, time tracking and people? Try Kaisha and see how it all looks in one place, with e-Factura built in.
ctaButton: Discover Kaisha
ctaLink: https://kaisha.to/
checklist:
  title: Questions to ask about your own back office
  intro: "You don’t need a consultant to spot the first problems. Ask yourself:"
  items:
    - How many separate tools do you use for invoicing, time tracking, people and documents?
    - Do you type the same information, such as hours or client details, in more than one place?
    - Do your invoices go to e-Factura from the same place where you create them?
    - Can you see each person’s remaining days off without checking a spreadsheet?
    - Does everyone see only what they need, such as billing settings or staffing?
    - Do your invoices handle credit notes and payment terms in working days without manual work?
faq:
  - q: What is e-Factura?
    a: e-Factura is ANAF’s electronic invoicing system. Romanian companies have to send their invoices through it, in a standard electronic format.
  - q: Can one app handle invoicing, time tracking and people for a small company?
    a: Yes. Kaisha covers invoicing with e-Factura, time tracking, vacations and people in one app, with one design and one access model.
  - q: How do you test an e-Factura integration without sending real invoices?
    a: With a local simulator of the ANAF system. It lets developers test invoice submission as often as needed, without depending on the real system.
  - q: Is Kaisha available in English?
    a: The app is built for Romanian companies, and its user guide is available in both Romanian and English.
---

Small companies rarely choose to work with five different tools. It just happens. An invoicing app comes first, then a spreadsheet for hours, then another tool for vacations, then a shared folder for documents. Each one solves a problem. Together, they create a new one: the same information typed in several places, and no single view of the business.

In Romania, there is one more layer. Invoices have to be sent to ANAF’s e-Factura system. This article walks through how we approached that with Kaisha, the Pantopix back office for Romanian SMEs: why the problem is harder than it looks, what we built, how we worked, and what any small company can check about its own setup.

## Why back office tools multiply in small companies

In a large company, invoicing, time tracking and HR are handled by different departments with integrated systems. In a small company, the same few people do all of it, usually with whatever tool was quickest to set up at the time.

The cost is not obvious at first. It shows up as hours entered twice, invoices checked by hand against a timesheet, a vacation balance nobody is sure about, or a document that lives in someone’s inbox. Every tool has its own login, its own logic and its own export.

State requirements make this harder. An invoicing process now has to fit ANAF’s e-Factura rules, and Romanian accounting rules are more detailed than they look from the outside. A tool that handles invoicing but not e-Factura adds another manual step at the end of every invoice.

## What Kaisha had to solve

Kaisha is a Pantopix product, built for small Romanian companies. The goal was one app for the work around the business itself. That meant three things:

**Separate tools for connected work.** Invoicing, time tracking, people and documents had to live in one app, with one consistent way of working.

**e-Factura as part of invoicing, not an extra step.** Sending invoices to ANAF had to happen from the same place where the invoice is created.

**A product that feels finished.** As features grew, the app needed a consistent design and clear rules about who can see what.

## Building e-Factura into the product

The simplest way to support e-Factura is an export: the app produces a file, and the user uploads it somewhere else. We chose to integrate e-Factura directly into Kaisha’s invoicing instead.

That comes with a practical challenge. You can’t test against ANAF’s real system every time you change something. So alongside the integration, we built a local ANAF simulator, which lets the team test invoice submission without depending on the real system.

## What we built

### 1. ANAF e-Factura integration

Kaisha sends invoices to e-Factura, runs a pre-check before an invoice is finalized, and can be turned on per organization. A local ANAF simulator supports testing.

### 2. Invoicing and file storage

Invoicing gained credit notes, payment terms in working days, due dates and email templates, plus a fix for invoice emails getting stuck. For files, Kaisha uses local storage with automatic cleanup and Google Drive as remote storage, separated per environment.

### 3. Time tracking and vacations

The time tracking page has filters, sorting and a quick way to log hours. Vacation tracking shows the remaining days off for each person.

### 4. A consistent design and clear access

A new design foundation for the frontend started with the Invoices area and was followed by a UI pass across the whole app. Users can choose dark mode (light, dark or system, saved on the account), and the dashboard has charts. Access rules were fixed for who can see projects, people, billing settings and staffing. A bilingual (RO/EN) user guide completes the product.

## How we worked

**Spec-first.** Features were described first, with OpenSpec, and built after.

**A straightforward stack.** The backend uses Java, Spring Boot and PostgreSQL, and the frontend uses Next.js and React.

**Automated delivery.** The app runs in Docker, with builds and tests in GitHub Actions. Smaller ops work kept it healthy: deploy fixes, search engine indexing and CI test stability.

**A simulator for the state system.** The local ANAF simulator made e-Factura testable without the real system.

## The result

Kaisha now covers invoicing with e-Factura, time tracking and people in one app. After the design and access work, the app looks and behaves more consistently.

> Government integrations need a good local simulator.

## What we learned

**Government integrations need a good local simulator.** You can’t test against the real system every time, so a simulator is part of the integration, not an extra.

**Many small fixes, done in one pass, change how a product feels.** Fixing UX issues together, instead of one by one, made Kaisha feel much more finished.

**Romanian accounting rules are more detailed than they look.** Payment terms in working days, credit notes and due dates all carry rules that have to be built in, not added later.
