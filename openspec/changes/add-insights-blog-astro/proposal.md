# Proposal

## Why

Insights articles render from Markdown through `marked` into one HTML string, so a post can hold text and nothing else. We want posts that carry animations, placed as blocks in the text or tied to scroll, and we want marketing to write those posts in TinaCMS without touching code. Seven drafts wait in `content/insights/` and none is published, so the rendering can change now without breaking a live link.

## What Changes

- An Astro project in `blog/` builds `/insights/`: the article list, one page per published article, an RSS feed and a sitemap. Next.js keeps every other page.
- The Astro build writes into `out/insights/`, so GitHub Pages still serves one artifact from one workflow.
- Articles move from `.md` to `.mdx` in `content/insights/`. The folder stays the single source for both builds: Astro renders the articles, and the Next.js homepage row keeps reading their front matter.
- Posts can hold animation blocks. The first three are `Scene` (the two existing canvas animations, the event stream and the metro map), `Reveal` (content that animates in on scroll) and `Pinned` (a sticky visual that changes step by step while text scrolls past).
- Each block is a component, a TinaCMS template and one registry entry. A test fails the build when the three disagree. An animation made for one post is a block of its own, with its script beside it in `blog/`.
- Articles gain a `date` field. A published article must have one; the page and the feed show it. The list keeps its manual `order`.
- Every block stops for visitors who ask for reduced motion, and every looping block has a pause control.
- TinaCMS edits posts on a laptop, with an insert menu for the blocks and a form for each block's settings.
- **BREAKING** for the code, with no change for visitors: the Next.js routes under `src/app/insights/` are removed. The URLs `/insights/` and `/insights/<slug>/` stay the same.

Out of scope, each left to a later change:

- Editing on the live site through Tina Cloud.
- Live preview inside the TinaCMS editor. On Astro it needs a server, and GitHub Pages has none.
- Romanian or German posts.
- Lottie, Rive or Motion blocks. They arrive when a post needs one.
- Moving the rest of the site to Astro.

## Capabilities

### New Capabilities

- `insights-blog`: the public Insights section. Covers the list, the article pages, drafts, the feed, the sitemap and the match with the site's look.
- `post-animation-blocks`: animation blocks inside an article. Covers the block set, scroll-driven behaviour, the motion and pause rules, and the registration rule.
- `insights-editing`: how an author writes and changes an article in TinaCMS, including blocks.

### Modified Capabilities

None. The repository has no specs yet.

## Impact

- **New code:** `blog/` (Astro project, own `package.json`, joined to the root as an npm workspace).
- **Changed code:** `src/components/Header.tsx` takes the current path as a prop, `src/lib/content.ts` reads `.mdx` front matter, `tina/config.ts` switches the insights collection to MDX with templates, `package.json` scripts, `.github/workflows/deploy.yml`, and the TinaCMS media folder moves from `public/team/` to `public/`. `src/anim-src/stream.js` and `src/anim-src/metro.js` gain pause and resume on their handles; the homepage and `/process/` load the same scripts.
- **New file:** `public/robots.txt`, which names the sitemap.
- **Removed code:** `src/app/insights/`.
- **Content:** seven files renamed from `.md` to `.mdx`. Each gets a `date` when it is published.
- **Dependencies added, all MIT:** `astro`, `@astrojs/mdx`, `@astrojs/react`, `@astrojs/rss`, `@astrojs/sitemap`.
- **Docs:** `README.md` and `AGENTS.md` gain the blog layout and the recipe for adding a block.
- **Risk:** three behaviours have no vendor documentation and decide the editing model. Task group 1 tested them on 4 December 2026 and all three hold. See design.md, "Spike results".
