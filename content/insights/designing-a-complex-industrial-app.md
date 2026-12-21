---
title: "Designing a complex industrial app from scratch, and keeping it easy to manage"
category: UX and design
badge: UI/UX
summary: Three-level navigation, role-based areas, and design as the link between engineers and developers, from a project for a compressor manufacturer.
author: Silviu Ciora
readTime: 7
order: 4
draft: true
link: /insights-silviu-ciora-interview-pim
linkLabel: Read the article →
review: "Wix title was 'Designing a PIM from scratch: how we made a complex industrial catalog easy to manage'. Reworded. The article text names the PIM project."
kicker: From our projects · Interview with Silviu Ciora
headline: "Designing a PIM from scratch: how we made a complex industrial catalog easy to manage"
titleAccent: complex industrial catalog
lede: "How we designed a PIM interface for a compressor manufacturer: three-level navigation, role-based areas, and design as coordination between engineers and developers."
role: UI/UX Design
photo: /team/individual/silviu.jpg
heroPhoto: /team/portraits/silviu.webp
authorBio: UI/UX design and business development at Pantopix RO. Designed the full interface of the PIM system described in this article.
ctaTitle: Free audit
ctaHeading: Is your product data scattered across systems?
ctaText: We review your product data and catalog and tell you where time is lost and whether a PIM is worth it.
checklist:
  title: Signs your product catalog needs a PIM
  items:
    - Product data lives in several programs, spreadsheets or documents, each with its own version.
    - Updating one product means changing it in more than one place.
    - The same product appears with different information on different websites or catalogs.
    - Engineers spend more time finding and checking data than improving it.
    - Adding a new product, variant or accessory requires several people and several tools.
    - Nobody is sure which source is the correct one.
faq:
  - q: What is a PIM system?
    a: A PIM (Product Information Management) system is a single place where a company manages all of its product data, such as technical specifications, variants, accessories and descriptions, and publishes it to every channel it uses.
  - q: Who uses a PIM in an industrial company?
    a: Mainly engineers and product managers who maintain technical data, plus the teams responsible for publishing products to websites, catalogs and partners. Access is usually based on roles.
  - q: Why does the UX of a PIM matter so much?
    a: Because the data is complex and the platform has many functions. Without clear navigation and role-based access, users lose time finding data and the risk of errors grows.
  - q: Do we need to replace all our systems to introduce a PIM?
    a: Not necessarily. A PIM often becomes the central source for product data and connects to existing systems. Where to start depends on how your data is organized today.
---

Industrial product data is rarely simple. A compressor catalog holds hundreds of items, series, variants and accessories, each with its own technical data, and the same products often have to appear on several websites. When that data lives in several legacy programs, every change becomes a small investigation.

This article explains how we designed, from scratch, the interface of a PIM (Product Information Management) system for a major compressor manufacturer: how we structured a platform with a great many functions, how we kept complex flows understandable, and what we learned about working between engineers and developers.

## Why PIM UX is hard

A PIM has to serve two goals that pull in different directions. Internally, it must let engineers manage complex, detailed data quickly and without unnecessary steps. Externally, it must publish that data consistently to every channel the company uses. More functions make the first goal harder; more channels make the second one riskier.

Our client had both problems. Products were managed with several programs and methods: compressors, items, series and numerous accessories. Engineers worked with a complicated, outdated system in which keeping track of products took a lot of time and attention. And because the same products were published on several company websites, every additional data source meant one more chance of different information for the same product.

## Structure first: navigation before screens

Before designing a single screen, we decided how people would move through the platform. With this many functions, the navigation structure determines whether users feel in control or lost.

### Three-level navigation

We chose a three-level structure: a main menu at the top, a first side menu and a second side menu. At the top, users choose the area they work in; in the first side menu, they reach the section; in the second, the detail. Every level answers one question: where am I, what am I working on, and which part of it.

1. **Top menu** Choose the area
2. **First side menu** Reach the section
3. **Second side menu** Open the detail

### Four main areas

The top menu divides the platform into four main areas:

* **Data Catalog** — products, items, series and accessories.
* **Publication** — publishing products to the company’s websites.
* **Maintenance** — maintaining and updating the data.
* **Admin** — users, roles and settings.

### Access based on roles

Each area has its own functions and is used by different people, so access depends on each user’s role. An engineer working on product data doesn’t need publication settings in front of them, and an administrator doesn’t need every technical field. Everyone sees what they need, without noise, which makes a large platform feel smaller to each person using it.

## Keeping complex flows logical

With a great many functions, flows can become complicated very quickly. The main design challenge was to give every function a clear place in the structure, so that users always know where they are and what comes next.

The navigation did most of that work. Once every function belonged to one area, one section and one detail level, new functions could be added without breaking the logic of the platform. On top of that structure we designed the full set of flows and the interface: how engineers find a product, edit it, configure it and prepare it for publication.

## Design as coordination

In a project like this, design is also coordination. We worked with several of the company’s technical specialists, who knew the products and the data, and with the developers building the back end. The design role sat in the middle, between the two teams.

> The question that helped most: what does the user need to be able to do in the end? Not how it gets built.

Discussions often drifted into long technical details that mattered for implementation but not for the design decision. Steering each meeting back to the end goal turned long debates into clear decisions, and gave both sides a solution that the engineers using the platform could easily understand.

## The result

The result is a PIM system in which engineers, and not only them, can navigate, edit and create multiple configurations tailored to the company’s needs. The internal platform is much easier to use than the previous system and brings new functions that respond directly to the client’s needs.

## What we learned

**Navigation is the foundation of a complex platform.** Deciding the structure before the screens made it possible to add many functions without losing clarity.

**Role-based access reduces complexity for everyone.** A large platform feels manageable when each user only sees what their work requires.

**Keep meetings on the goal, not the mechanism.** In projects with many technical stakeholders, the designer’s value is often in turning long technical discussions back into clear decisions.
