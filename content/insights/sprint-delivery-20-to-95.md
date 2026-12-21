---
title: "From 20% to 95%: how we fixed sprint delivery for an industrial client"
category: Engineering and delivery
badge: "95%"
summary: How better refinement, retrospectives and coding practices made delivery predictable for an industrial client.
author: Mihnea Lazăr
readTime: 5
order: 1
draft: true
link: /insights-mihnea-lazar-interview
linkLabel: Read the article →
review: "Wix title said 'on a graph-based PIM project'. Reworded to keep PIM off the site. The article text below still names the PIM project: check before sharing widely."
kicker: From our projects · Interview with Mihnea Lazăr
lede: Why software teams miss their sprints, and how better refinement, retros and coding practices took a team from 20% to 95% in-sprint delivery.
role: Developer & CEO
photo: /team/individual/mihnea.jpg
heroPhoto: /team/portraits/mihnea.webp
authorBio: Developer & CEO at Pantopix RO. Worked on delivery and engineering practices on this project.
ctaText: Are your sprints delivering what you plan? In five working days we review the two areas you choose and send a written report with the changes worth making first.
checklist:
  title: Questions to ask about your own team
  intro: "You don’t need a full audit to spot the first problems. Look at your last few sprints and ask:"
  items:
    - What share of planned tickets was actually delivered within the sprint?
    - Is every ticket refined and clear before it enters the sprint?
    - Does the team leave meetings knowing what was decided?
    - Do your retrospectives lead to concrete changes, and do you follow up on them?
    - Are good coding practices applied consistently across the project?
    - Could you tell your client today, with confidence, what the next release will contain?
faq:
  - q: What is a good sprint completion rate?
    a: It depends on the team, but most of the planned work should be delivered within the sprint. On this project, the team went from about 20% to about 95% in six months.
  - q: Why is backlog refinement important?
    a: Refinement makes sure tickets are clear before they enter a sprint. Without it, teams discover the real scope halfway through, and work spills into the next sprint.
  - q: Why use a graph database for a PIM system?
    a: Product data is full of relationships between products, variants, properties and documents. A graph stores them directly, which makes the data easier to query and a good base for an LLM.
  - q: How long does a review of our delivery take?
    a: "An initial review fits into our free audit: five working days on the two areas you choose, followed by a written report with prioritized recommendations."
---

Many software projects don’t fail on technology. They fail on predictability. The team works hard, but the client never knows what will actually ship at the end of a sprint. Releases slip, plans are redone, and trust erodes on both sides.

This article walks through how we approached that problem on a PIM project for a large industrial manufacturer: why sprint completion was low, why we fixed the way of working first, what we changed, and what any software team can check on its own. Along the way, we built a PIM system in a graph database, ready for an LLM on top of it.

## Why teams miss their sprints

A low sprint completion rate rarely has one cause. More often, it is a chain. Tickets enter the sprint without being clear. Developers discover the real scope halfway through. Questions wait for the next meeting. Work spills into the next sprint, and the next plan starts already behind.

Without good engineering practices, the chain gets longer. Code that isn’t reviewed or consistent takes longer to change and breaks more often, so more time goes into fixing than into delivering.

The usual reaction is to push harder: more pressure, more people, longer days. That rarely helps, because it doesn’t change how work enters the sprint or how it moves through it.

## Where the project stood

When we started, only about 20% of tickets were delivered in the sprint they had been planned for. We saw two causes:

**No refinement.** The team didn’t refine tickets, so work entered the sprint before it was clear what had to be done.

**No shared engineering practices.** Good software practices weren’t applied on the project, which made the work slower and less stable.

For the client, the result was the same: deliveries that were hard to predict.

## Fixing the way of working first

We could have focused only on the system and treated delivery as a side issue. We chose to fix the way the team worked at the same time as building the PIM, and to start with the few changes that would have the biggest effect.

We didn’t change everything at once. We prioritized meetings, retrospectives and coding practices, because that is where the biggest losses were. A small set of changes is easier for a team to adopt, and its effect is easier to see.

## What we built and changed

### 1. A PIM system in a graph database

We built a PIM management system in a graph database. It manages industrial product data in a format that can easily have an LLM on top of it. A graph stores products and the relationships between them directly, which makes the data easier to query and to extend.

### 2. Refinement and better meetings

We brought back refinement, so tickets were clear before entering the sprint. We improved the team’s meetings and syncs, so it was clear what was discussed and what was decided, and we worked on aligning the team on every ticket.

### 3. Retrospectives that lead to change

We made the retrospective the place where the team sees what works and what needs to change, and decides what to do about it.

### 4. Good coding practices

We introduced good software development practices on the project, so the code became easier to change and releases more stable.

## How we worked

**Start with the biggest losses.** We began with meetings, retrospectives and coding practices, not with a full process overhaul.

**Clarify before committing.** Refinement made sure every ticket was understood before it entered the sprint.

**Align the team on every ticket.** Communication and shared understanding of each ticket reduced work that stalled halfway.

**Watch the numbers.** We followed in-sprint delivery from sprint to sprint. After a couple of weeks, delivery speed was already going up.

## The result

The share of tickets delivered within the sprint went from about 20% to over 80% in two months, and to about 95% in six months.

The client now receives stable releases, and delivery is much more predictable than when we started. The product data is managed in a graph database, in a format ready for an LLM.

> The retrospective is where improvement starts.

## What we learned

**The retrospective is where improvement starts.** It is the moment when the team sees its own problems and decides what to change. Without it, the same issues repeat every sprint.

**Alignment on tickets saves more time than speed.** A ticket that everyone understands before the sprint is worth more than a fast start on a ticket nobody has clarified.

**Good practices are not spectacular, but they add up.** Communication, refinement and good software delivery practices, together, took in-sprint delivery from 20% to 95%.
