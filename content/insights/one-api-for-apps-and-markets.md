---
title: "One API for every app and market: building a manufacturer's backend"
category: Platform and backend
badge: API
summary: One central API, one login and automatic image and document sync for a manufacturer's apps and markets.
author: Bogdan Rad
readTime: 6
order: 2
draft: true
link: /insights-bogdan-rad-interview-graph
linkLabel: Read the article →
review: "Wix title was 'One source for product data: building the backend of a knowledge-graph PIM'. Reworded around the API. The article text names the knowledge-graph PIM. Still open from the design: add a concrete figure to The result (apps on the API, markets or products)."
kicker: From our projects · Interview with Bogdan Rad
lede: Why scattered product data is hard to fix, and how we built a PIM backend on a knowledge graph, with one login and automatic asset sync.
role: Developer & CEO
photo: /team/individual/bogdan.jpg
heroPhoto: /team/portraits/bogdan.webp
authorBio: Developer & CEO at Pantopix RO. Built the central backend, login and asset sync of the knowledge-graph PIM.
ctaText: Is your product data spread across several systems, with every app collecting it differently? With our free audit, we review the two areas you choose and tell you where your data gets lost and what’s worth centralising first.
checklist:
  title: Questions to ask about your own product data
  intro: "You don’t need a full audit to spot the first problems. Ask your team:"
  items:
    - How many systems hold part of the data for a single product?
    - Do your apps and partner feeds get product data from one API, or does each connect to the source systems directly?
    - Can you publish different prices, options and properties per market without copying data?
    - Are images and documents linked to products automatically, or does someone do it by hand?
    - Does every app handle login and permissions on its own, or is there one role model?
    - Can you change the system behind your data without breaking the apps that use it?
faq:
  - q: What is a PIM system?
    a: A product information management system is the central place where a company manages product data, such as technical properties, prices, images and documents, and publishes it to websites, apps, partners and markets.
  - q: Why use a knowledge graph for product data?
    a: "Product data is full of relationships: products, variants, options, accessories, properties and documents. A knowledge graph stores those relationships directly, which makes them easier to query and to change."
  - q: Can a new PIM backend work with SAP?
    a: Yes. In this project, the platform runs on SAP BTP, uses its security model, and SAP can trigger data jobs through a secure gateway.
  - q: How long does a product data review take?
    a: "An initial review fits into our free audit: about five working days of analysis, followed by a report with prioritized recommendations."
---

Industrial manufacturers rarely have too little product data. They have too many places where it lives. Technical data sits in one system, prices in another, images in an asset library, documentation somewhere else. Every new app, portal or partner feed collects the same data again, and every copy drifts a little further from the others.

This article walks through how we approached that problem for a large industrial manufacturer: what the client was dealing with, why we built one central backend instead of more point-to-point integrations, what we built, and what any team with a complex product catalog can check on its own.

## Why scattered product data is hard to fix

Product data is not one kind of data. A product has technical properties, market-specific prices, options and accessories, images, documents and versions. Each of these usually has its own owner and its own system, often for good reasons.

The problem appears when the data has to be used together. A product page, a partner catalog or a configurator needs all of it at once, for the right market and in the right version. If every application assembles that picture on its own, the same logic is written several times, and mistakes are fixed in one place but not in the others.

Security adds a second layer. Different people and partners should see different data. If every app handles login and permissions on its own, access becomes hard to control and hard to audit.

## What the client was dealing with

The client needed one place to manage product data and publish it to different markets, to partners and to their own apps. We saw four connected needs:

**Scattered product data.** Technical data, prices, images and documentation lived in many systems, with no single API the apps could rely on.

**Login and permissions per app.** The apps needed company login and roles deciding who sees which data, with separate test and production environments.

**Manual asset work.** Product images and documents lived in a separate asset library and had to be linked to the right products and kept in sync without manual work.

**Uncontrolled access to the graph.** Several services needed access to the graph database, its hosting was moving, and the client’s SAP system needed a secure way to trigger data jobs.

## One central backend, not more integrations

The quick fix for scattered data is another integration: connect the next app directly to the systems it needs. Over time, this creates a web of connections that nobody fully understands.

We chose the opposite: one central backend with a single API, one login and role model for every app, and one service in front of the graph database. New apps connect to that backend, not to the source systems. The rule for changes was equally simple: an API that is in use doesn’t break. A new version is built next to the old one.

## What we built

### 1. The central product API

The core of the platform is an API for article search, filtering and sorting, with prices for different markets, product options and accessories. It handles publications for different markets, with templates, versions, roles, countries and scheduling, and rules for which technical properties show up for which products. Product data can be edited directly in the knowledge graph. The API integrates with the client’s image library, documentation system, product configurator and other internal systems.

### 2. One login and one role model

We built the login layer in front of the apps and a central security setup with all app roles. In the backend, access to data is decided by role. Service tokens handle calls between services and automated tests, and the frontends handle login and sessions in the same way.

### 3. Automatic image and document sync

An importer brings in approved assets from the asset library and handles updates and deletes. One asset can be linked to multiple products and versions. Dedicated APIs serve the images and documents to the apps.

### 4. Controlled access to the graph

A single service now sits in front of the graph database. We moved the environments to the new graph hosting, added zero-trust network access with OpenZiti and set up deployment pipelines for the graph ETL. A secure gateway lets SAP start data jobs and check their status.

## How we worked

**A proven backend stack.** The backend is built in Java with Spring Boot, with message queues between services, running on SAP BTP cloud.

**Two data stores, each for what it does best.** PostgreSQL holds the structured data, and a knowledge graph (RDF/SPARQL) holds the product data and the relationships between products, properties and assets.

**Security per environment.** Login and roles use SAP BTP security (OAuth2/JWT), with separate CI/CD pipelines for each environment.

**Visibility from the start.** Caching, monitoring and tracing were part of the platform, with Spring Cloud Gateway, Kubernetes and Prometheus around the graph access.

## The result

The platform has been in production for a long time and is the core API of the client’s platform. All their internal tools and apps run on it. Every app uses one login and one role model, and giving a new group access is just configuration. Images and documents appear in the apps automatically, graph access is centralised, and SAP can trigger data processing securely.

> A knowledge graph fits product data, if you watch performance.

## What we learned

**A knowledge graph fits product data, if you watch performance.** Relationships between products, properties and assets are natural in a graph. Caching helps a lot, but it has to be balanced against the load on the database.

**Put one service in front of shared resources, early.** One security setup and one service in front of the graph made later changes, including a hosting move, much easier.

**Simple is more reliable.** In the asset sync, removing parts that weren’t needed made the system more stable. And an API in use is never broken: the new version is built next to the old one.
