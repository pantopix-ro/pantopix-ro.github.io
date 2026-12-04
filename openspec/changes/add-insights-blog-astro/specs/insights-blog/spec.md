# Spec Delta

## Purpose

The Insights section shows the company's articles to visitors: one list page, one page per published article, a feed and a sitemap, all in the look of the rest of the site.

## ADDED Requirements

### Requirement: Article list
The site SHALL show all articles at `/insights/`, in the order that each article's `order` value gives. Each article SHALL show its badge, category, title, summary, author and reading time.

#### Scenario: Visitor opens the list
- **WHEN** a visitor opens `/insights/`
- **THEN** the page shows one card for each file in `content/insights/`
- **AND** the cards follow the ascending `order` value

### Requirement: Article page
The site SHALL serve each published article at `/insights/<slug>/`, where the slug is the file name without its extension. The page SHALL show the category, title, author, publish date, reading time and the article body.

#### Scenario: Visitor opens a published article
- **WHEN** a visitor opens `/insights/kaisha-one-back-office/` and that article is published
- **THEN** the page shows the article's title and body
- **AND** the page shows the article's publish date

#### Scenario: Visitor follows a card
- **WHEN** a visitor selects the card of a published article on the list
- **THEN** the browser opens that article's page

### Requirement: Drafts
An article with `draft: true` SHALL appear on the list with the label "Coming soon" and SHALL NOT have a page or a link.

#### Scenario: Draft on the list
- **WHEN** an article has `draft: true`
- **THEN** its card shows "Coming soon"
- **AND** the card is not a link

#### Scenario: Draft has no page
- **WHEN** a visitor opens the address of a draft article
- **THEN** the site returns the not-found page

### Requirement: Publish date
A published article SHALL have a publish date. The build SHALL fail when a published article has no publish date. The publish date SHALL NOT change the order of the list.

#### Scenario: Published article without a date
- **WHEN** an article has `draft: false` and no `date` value
- **THEN** the build fails
- **AND** the message names the article file

#### Scenario: Draft without a date
- **WHEN** an article has `draft: true` and no `date` value
- **THEN** the build passes

### Requirement: Test articles stay out of the live site
The deployed site SHALL NOT contain an article that exists only for tests.

#### Scenario: Deploy build
- **WHEN** the workflow builds the site for deployment
- **THEN** the output has no page, feed item or sitemap entry for a test article

### Requirement: Same look as the site
The Insights pages SHALL use the same header, footer, fonts, colours and article typography as the other pages of the site.

#### Scenario: Header and footer match
- **WHEN** a visitor compares `/insights/` with `/services/`
- **THEN** the header and the footer show the same links, in the same layout

#### Scenario: Current section is marked
- **WHEN** a visitor is on `/insights/`
- **THEN** the Insights link in the header is marked as the current page

### Requirement: One deployment
The Insights pages SHALL deploy together with the rest of the site, from one workflow run, to one GitHub Pages artifact.

#### Scenario: Push to main
- **WHEN** a commit lands on `main`
- **THEN** one workflow run publishes the homepage and the Insights pages together

#### Scenario: Insights build fails
- **WHEN** the Insights build fails
- **THEN** the workflow run fails
- **AND** the live site does not change

### Requirement: Homepage row stays in step
The homepage Insights row SHALL show the same articles, drafts and links as the list at `/insights/`.

#### Scenario: Article is published
- **WHEN** an author changes an article from draft to published
- **THEN** after the next deployment the homepage row and the list both link to the article

### Requirement: Feed
The site SHALL publish an RSS feed at `/insights/rss.xml` that contains the published articles and no drafts.

#### Scenario: Reader fetches the feed
- **WHEN** a feed reader requests `/insights/rss.xml`
- **THEN** the response lists each published article with its title, summary, publish date and address

#### Scenario: Feed is discoverable
- **WHEN** a feed reader opens `/insights/`
- **THEN** the page head links to the feed

### Requirement: Sitemap
The site SHALL publish a sitemap for the Insights section that contains the list page and each published article.

#### Scenario: Draft is absent
- **WHEN** an article has `draft: true`
- **THEN** the sitemap does not contain its address

#### Scenario: Crawler finds the sitemap
- **WHEN** a crawler requests `/robots.txt`
- **THEN** the response names the address of the Insights sitemap

### Requirement: Page metadata
Each article page SHALL set its title and its description from the article's title and summary.

#### Scenario: Shared link
- **WHEN** a person shares the address of an article
- **THEN** the preview shows the article's title and summary

#### Scenario: Canonical address
- **WHEN** a crawler reads an article page
- **THEN** the page names its own address at `https://pantopix.ro/insights/<slug>/` as the canonical address
