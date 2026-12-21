---
title: "Not every document needs AI: building a cost-efficient extraction pipeline on Azure"
category: AI & Data
badge: Rules + AI
summary: "Deterministic processing where possible, Azure AI where needed: turning large volumes of PDFs into structured data."
author: Andrei Milaș
readTime: 5
order: 8
draft: true
link: /insights-andrei-milas-interview-structured-data
linkLabel: Read the article →
review: "Design title was 'From PDFs to structured data: rules where possible, AI where needed'. Still open from the design: add a concrete figure to The result (documents or pages processed, or the share handled without AI)."
kicker: From our projects · Interview with Andrei Milaș
lede: Why extracting data from PDFs at scale is hard, and how we combined deterministic processing with Azure Document Intelligence to balance accuracy, speed and cost.
role: Cloud & Software Engineer
photo: /team/individual/andrei.jpg
heroPhoto: /team/portraits/andrei.webp
authorBio: Works as Cloud & Software Engineer at Pantopix RO. Designed the architecture of the document extraction pipeline on Azure.
ctaTitle: Free audit
ctaText: Do you have large volumes of documents you want to turn into structured, usable data? With our free audit, we review AI features and tell you where AI makes sense, where simpler processing is enough, and what to start with.
checklist:
  title: Questions to ask before you start a document extraction project
  intro: "You don’t need a full audit to spot the first decisions. Ask your team:"
  items:
    - How many documents do you need to process, and how often will new ones arrive?
    - Which data do you actually need from each document?
    - Which documents or fields follow a predictable structure that fixed rules can handle?
    - Where do you really need AI, because the documents are too varied or complex?
    - How will you check that the extracted data is accurate, and who validates it?
    - Do you know the cost per document of your approach at full volume, not just on a sample?
faq:
  - q: How do you extract structured data from PDFs?
    a: With a pipeline that reads the documents, extracts the needed information and stores it in a structured format. Depending on the documents, extraction can use fixed rules, AI-based tools such as Azure Document Intelligence, or a combination of both.
  - q: Should you use AI for all document extraction?
    a: Not necessarily. AI handles complex and varied documents well, but at large volumes it adds cost and time. Using deterministic processing wherever possible, and AI only where it’s needed, balances accuracy and cost.
  - q: What is Azure Document Intelligence?
    a: A Microsoft Azure service that uses AI to extract text, structure and data from documents such as PDFs. It is useful for documents that are too complex or varied for fixed rules.
  - q: How long does an AI readiness review take?
    a: "An initial review fits into our free audit: about five working days of analysis, followed by a report with prioritized recommendations."
---

Most companies have more information in documents than in databases. Reports, specifications, certificates and technical files are usually stored as PDFs. The data is there, but no system can query it, compare it or use it until someone turns it into structured data.

AI makes that easier than ever. It also makes it easy to overspend. This article walks through how we approached document extraction for a large company in the energy sector: why extraction at scale is hard, why we didn’t send everything through AI, what we built, and what any team planning a similar project can check on its own.

## Why document extraction at scale is hard

Extracting data from a single document is a small task. Extracting it from a large volume of documents is a different problem, with three forces pulling in different directions.

**Volume.** With many documents, every second and every cent per document is multiplied. An approach that works on a sample can become slow or expensive on the full set.

**Accuracy.** Structured data is only useful if it is right. Errors in extraction travel into every system and decision that uses the data later.

**Cost.** AI-based extraction handles complex and varied documents well, but it has a price per document and takes time. Using it everywhere is the simplest design, but rarely the most efficient one.

A good pipeline has to balance all three, not optimize for one.

## The client’s situation

The client needed to extract information from unstructured documents, such as PDFs, and turn it into structured data. The volume of documents was large, the data had to be accurate, and processing costs had to stay in balance with performance.

On top of that, the deadlines were tight. The solution had to deliver usable results quickly, and improve with every round of review.

## Deterministic first, AI where it’s needed

The obvious design would have been to send every document through AI-based extraction. It is simple to build and handles almost any document. At large volumes, it is also the most expensive and the slowest option.

We chose a combined approach. The pipeline uses deterministic processing wherever possible, with fixed rules for the tasks that can be solved reliably without AI. AI-based extraction is reserved for the more complex tasks, where documents are too varied for fixed rules. This keeps the required accuracy while optimizing execution time and costs.

## What we built

### 1. The pipeline architecture on Azure

The pipeline runs on Microsoft Azure. Azure Blob Storage holds the documents and the data, and Azure Document Intelligence handles the AI-based extraction. The architecture defines how documents move through the pipeline and which tasks go to deterministic processing and which to AI.

### 2. A Go tool for data migration and processing

Moving and processing large volumes of data between Azure Blob Storage containers needed its own tool. We built it in Go, for migrating and processing data at the scale the project required.

### 3. The processing components

The processing components are written in Python. They were implemented and refined together by the team, and they carry the logic for both the deterministic steps and the AI-based extraction.

## How we worked

**Architecture first.** We started by designing how the pipeline should work as a whole, before building its parts.

**The right tool for each task.** Every task was assessed: could it be solved with fixed rules, or did it need AI? Only the second group went to AI-based extraction.

**Validation at every step.** Extraction results were checked against the required quality, so problems surfaced early.

**Iteration with the client.** The extraction process was refined iteratively, based on validation results and frequent feedback from the client.

## The result

We processed and delivered a large volume of structured data extracted from the source documents.

Through iterative improvements and close collaboration with the client, the pipeline reached the required level of data quality, while balancing accuracy, performance and processing costs.

> Choose the approach, don’t default to AI.

## What we learned

**Choose the approach, don’t default to AI.** With large datasets and cost constraints, the right processing approach matters more than the most powerful one. Deterministic processing, where it works, is faster and cheaper.

**Frequent validation keeps quality on track.** Checking results often, against what the client actually needs, is what brought the pipeline to the required quality.

**Demanding reviews make a better solution.** Tight deadlines and continuous reviews made the project demanding. They also helped refine the solution and align the results with expectations.
