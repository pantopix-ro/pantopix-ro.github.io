# Design

## Context

The site is a Next.js 16 static export. `next build` writes `out/`, and `.github/workflows/deploy.yml` uploads that folder as the one GitHub Pages artifact. No code runs on a server.

Insights today:

- `content/insights/*.md` holds seven articles, all `draft: true`.
- `src/lib/content.ts` reads them with `gray-matter` and turns the body into HTML with `marked`.
- `src/app/insights/page.tsx` and `src/app/insights/[slug]/page.tsx` render the list and the article.
- `src/components/InsightsRow.tsx` shows the same articles in a row on the homepage.
- `tina/config.ts` has an `insights` collection with `format: 'md'`.

The canvas animations are plain ES5 scripts in `src/anim-src/`. `npm run anim` bundles them to `public/anim/`, and `src/components/Anim.tsx` mounts them in React.

Two constraints shape the design. GitHub Pages serves one artifact, so two builders must write one folder. And TinaCMS on Astro needs a server for live preview, which rules live preview out.

The research behind the tool choices is in [research.md](research.md).

![Build and deploy flow](sequence.svg)

## Goals / Non-Goals

**Goals:**

- A post can hold animation blocks, and adding a block type is a small, repeatable job.
- The article files stay plain MDX in git, readable without TinaCMS.
- The blog shares the site's header, footer and CSS from one source.
- The Astro build needs no credentials and no network service.

**Non-Goals:**

- A React runtime inside the blocks. Blocks are Astro components with a small script.
- Sharing page components between Next.js and Astro beyond the header and footer.
- Search, tags, pagination or comments. Seven articles do not need them.

## Decisions

### D1. Astro builds only `/insights/`

Next.js keeps every other page. Astro (MIT) builds the list, the article pages, the feed and the sitemap.

Rejected: MDX inside the Next.js app, which the research recommended for having one toolchain. The owner chose Astro for its island model and for a blog that can later move or grow on its own. Rejected too: moving the whole site to Astro, about a week of porting with no gain for visitors.

### D2. The Astro project lives in `blog/` as an npm workspace

The root `package.json` gains `"workspaces": ["blog"]`. One `npm ci` installs both, with one lockfile, so the workflow keeps its single install step and its npm cache.

Rejected: a second repository. It splits the content from the site and needs a second deploy. Rejected: Astro files at the repository root. Two frameworks then fight over `src/`, `public/` and `tsconfig.json`.

### D3. Astro writes into `out/insights/` after Next.js

`blog/astro.config.mjs` sets `site: 'https://pantopix.ro'`, `base: '/insights'`, `trailingSlash: 'always'` and `outDir: '../out/insights'`. The root `build` script runs `next build` first, because Next.js empties `out/`, then `astro build`. Removing `src/app/insights/` means Next.js writes nothing to `out/insights/`, so the two outputs cannot collide. Astro's own assets land in `out/insights/_astro/`, inside its base path.

Rejected: building to `blog/dist` and copying in the workflow. A local `npm run build` would then differ from the deployed result.

### D4. `content/insights/*.mdx` is the single source

Astro reads the folder with a content collection: `glob({ pattern: '*.mdx', base: '../content/insights' })`, with a schema for the front matter (D15 adds the date). `src/lib/content.ts` learns to list `.mdx` files and returns their front matter, which is all the homepage row needs. It stops calling `marked` for MDX bodies. `marked` stays for `content/pages/privacy.md` and the service pages.

Rejected: moving the articles into `blog/src/content/`. The homepage row and TinaCMS both expect `content/`.

### D5. Astro's MDX pipeline renders the body

The article page calls `render(entry)` and passes the block registry: `<Content components={blocks} />`. The build then reads the files and nothing else.

Rejected: TinaCMS's own renderer, `TinaMarkdown` from `@tinacms/astro`. It reads content through Tina's data layer, so every build would start Tina's local GraphQL server, and a block that Claude Code wrote by hand would have to pass through Tina's parser first.

Astro's documentation shows `components` for overriding HTML elements and does not state that it maps custom tag names without an import. MDX itself resolves undeclared tag names from that map, so this should work. Task 1.2 confirms it. If it fails, a remark plugin of about 20 lines injects the imports at build time.

### D6. A block is three things with one name

- `blog/src/blocks/<Name>.astro`: the markup, its scoped CSS and its script.
- A template in `tina/blocks.ts`: the name and the fields the author fills in.
- One line in `blog/src/blocks/index.ts`: the registry that D5 passes to `<Content>`.

`scripts/test-blocks.mjs` compares the registry, the templates and the block names used in every article, and `npm test` runs it. `AGENTS.md` carries the recipe, so adding a block is one pass for Claude Code.

An animation made for one post follows the same recipe: it is a block of its own, and its script sits beside the component in `blog/src/blocks/`. It does not go into `src/anim-src/`, which holds the animations of the Next.js pages.

Rejected: React components with `client:visible`. Each would ship the React runtime to a page that otherwise needs none, and the canvas scripts are plain ES5 already.

### D7. `Scene` loads the existing canvas bundles

`Scene` covers the two canvas animations the site has: `stream` (the homepage event stream) and `metro` (the services map on the homepage and `/process/`). Both were drawn for those pages, so `Scene` is the block for reusing them and no more. The template offers the two names as a fixed list.

`Scene.astro` renders a `<canvas>` and a pause button, then loads `/anim/<name>.js` from the site root when the block nears the viewport. `scripts/bundle-anim.mjs` already writes those files to `public/anim/`, and Next.js copies them to `out/anim/`. The blog reuses them from the same origin and bundles no copy.

Both scripts already stop drawing when the canvas leaves the viewport or the tab is hidden, and both draw a still frame under reduced motion. Neither can be paused from outside. Both restart their loop when the canvas re-enters the viewport and when the tab regains focus, so a pause is a flag that the loop and those two paths all check. The handles `cv._stream` and `cv._metro` gain `pause()` and `resume()`. This is the one change to code that the homepage and `/process/` also run, so its pull request runs `npm test` and checks both pages by eye.

In `astro dev` the files are absent, because Next.js serves them. The dev config adds a small Vite middleware that serves `../public/` as a fallback, which covers `/anim/`, the favicon and the article images of D17. `dev:blog` runs `npm run anim` first, so the bundles exist.

Rejected: importing `src/anim-src/*.js` into the Astro bundle. The scripts define globals and are written to load as classic scripts.

### D8. Scroll effects use CSS first, and no animation library

`Reveal` uses CSS scroll-driven animation (`animation-timeline: view()`), inside `@supports (animation-timeline: view())` and `@media (prefers-reduced-motion: no-preference)`. The final state is the default style, so a browser without support shows everything. Chrome, Edge, Safari 26 and Firefox 159 support the feature; Firefox shipped it on 27 October 2026.

`Pinned` uses `position: sticky` and one `IntersectionObserver` that sets a `data-step` attribute. The visual reacts in CSS. Each step has a title, a text and an optional image; the pinned area shows the image of the active step and cross-fades to the next. A step without an image shows its number. Under reduced motion the image changes without the fade.

Rejected: GSAP, which is free to use and not OSI open source. Rejected for now: Motion (MIT). No planned block needs it, and it can join later without a design change.

### D9. The header and footer are the existing React components

`Header.tsx` calls `usePathname` from Next.js. It gets a `path` prop instead, and a three-line Next.js wrapper passes `usePathname()`. Astro renders `Header` and `Footer` through `@astrojs/react`. The header hydrates with `client:idle` for its menu button; the footer is static HTML. The layout imports `src/app/globals.css` and the `@fontsource` files, so the type and colours come from one source. It also renders `LogoSymbol`, the hidden SVG sprite that the header and footer logos point at; without it both logos are blank.

In the Astro preview on port 4321 the header links to `/services/` and the other Next.js pages return not-found, because only the Next.js server has them. The README says so and points to `npx serve out` for a check of the whole site.

Decided on 4 December 2026 after the spike: the blog renders `Header` as static HTML, without `client:idle`, and the layout carries a script of about 10 lines that toggles the `open` class and `aria-expanded` on the menu button. The markup and the navigation data stay in one file; the toggle exists twice, once in React and once in the script. The blog pages then load no React.

Rejected: `client:idle`. It costs 69.5 kB (gzip) on every blog page for one button.

Rejected: rewriting the header in Astro. It ships no React to blog pages, 69.5 kB less (gzip, measured in the spike), but the navigation then lives in two files that drift apart. If the weight matters after measuring, this decision is the one to revisit.

The homepage hides this header and carries its own (`ClassicNav`). The blog uses the standard header, the same as `/services/` and `/process/`.

### D10. TinaCMS stays where it is, and edits MDX

The admin keeps running from the root through `npm run cms`. The `insights` collection changes to `format: 'mdx'`, and its body field gains `templates` imported from `tina/blocks.ts`. A second script, `npm run cms:blog`, starts TinaCMS with both dev servers, so the author edits at `localhost:3000/admin/` and previews at `localhost:4321/insights/`.

Rejected: `tinacms init` for Astro, which installs `@tinacms/astro` and an SSR adapter for live preview. GitHub Pages cannot run the adapter, and the form editor needs neither.

### D11. Drafts keep today's behaviour

`draft: true` lists the card as "Coming soon" with no link. The article route's `getStaticPaths` skips drafts, and the feed and sitemap skip them too.

### D12. Feed and sitemap cover the blog only

`@astrojs/rss` writes `/insights/rss.xml`. `@astrojs/sitemap` writes `/insights/sitemap-index.xml`. The Next.js pages have no sitemap today; a site-wide one is a separate change.

The site has no `robots.txt`, so a crawler has no pointer to the sitemap. The cutover adds `public/robots.txt` with one `Sitemap:` line and no disallow rule.

### D13. A spike decides the editing model before the build

Three behaviours have no vendor documentation:

1. TinaCMS saves an inserted block as clean MDX.
2. Astro maps that tag to a component without an import in the file.
3. TinaCMS keeps a registered block that was written by hand, across open and save.

Task group 1 tests them on one article, along with the merged build and the shared header. Behaviours 1 and 3 are tested on three block shapes, because TinaCMS stores each in a different form: `Scene` (settings only), a wrapper block that holds rich text, as `Reveal` does, and a block with a list setting, as `Pinned` does for its steps. The spike branch is not merged, and its Astro scaffold is the starting point of group 2. The results go into this file under a new heading, "Spike results".

A shape that fails is handled alone: that block is written by hand in the file and has no template, and the others keep theirs. If 1 or 3 fails for every shape, articles with blocks are edited as files and TinaCMS edits text-only articles. The `insights-editing` spec then loses "Insert a block", "Edit block settings" and "Blocks added outside the editor", and task group 6 shrinks to match. If 2 fails, the remark plugin from D5 covers it and nothing else changes.

### D14. English only

No locale routing and no translated front matter. `<html lang="en">` matches the rest of the site.

### D15. A publish date beside the manual order

The front matter has no date today. The schema gains `date`, optional while `draft: true` and required once the article is published; the build names the file when it is missing. The article page shows the date and the feed uses it as the item date. The list and the homepage row keep the ascending `order` value, because marketing has not settled the line-up.

Rejected: sorting by date. It is the right default for a running blog and wrong for seven launch articles with a planned sequence. The switch is one line when the owner wants it.

### D16. A fixture article for checks

Every real article is a draft, so no page, feed item or sitemap entry exists to check. `blog/src/fixtures/` holds one published article that uses all three blocks. The collection loads the folder only when `INSIGHTS_FIXTURES=1`, which `astro dev` and the test build set. The deploy build does not set it, and `scripts/test-blocks.mjs` fails when the fixture's address is in `out/`.

Rejected: publishing one of the seven drafts to test with. The text is not ready, and a test must not decide what goes live.

### D17. Article images live in `public/insights/`

TinaCMS uploads go to `public/team/` today, because the media root is `team`. The media root becomes the `public/` folder itself, so an author picks `insights/` for article images and `team/` for photos. The stored paths start at the site root (`/insights/…`, `/team/…`), so the existing team photos keep theirs. Next.js copies `public/` to `out/`, and the blog pages load the images from the same origin, as `Scene` does with `/anim/`.

After the cutover `public/insights/` and the blog both write to `out/insights/`. The guard of the build script then changes from "the folder does not exist" to "the folder holds no `index.html`", and Astro runs with `emptyOutDir: false`.

Rejected: images beside the articles in `content/insights/`, optimised by Astro. TinaCMS cannot upload outside `public/`.

## Spike results

Run on 4 December 2026 on the branch `spike/insights-blog-astro`, with Astro 7.4.14, `@astrojs/mdx` 8.1.6, `@astrojs/react` 7.1.9, TinaCMS 3.15 and Next.js 16.4.6. All three behaviours of D13 hold for all three block shapes, so no fallback applies.

| Task | Result |
|---|---|
| 1.1 Astro builds the article | Pass. The glob loader reads `../content/insights/*.mdx` from `blog/`. |
| 1.2 Blocks render without an import | Pass. `<Content components={blocks} />` maps `Scene`, `Reveal` and `Pinned`. The plugin fallback of D5 is not needed. |
| 1.3 Insert through the editor | Pass. The Embed menu lists the three templates. The saved file gains one clean tag per block: `<Scene label="…" name="stream" />`, `<Reveal>` with its text inside, `<Pinned steps={[{ title: "…", text: "…" }]} />`. |
| 1.4 Round trip of hand-written blocks | Pass. After an edit of one paragraph in the editor, the saved file differs in that one line. The three blocks are byte-identical. |
| 1.5 Merged build | Pass. `next build`, then `astro build` into `out/insights-next/`. One static server serves `/`, `/services/`, the Astro article and `/anim/metro.js`. |
| 1.6 Shared header and footer | Pass. Same links in the same order as `/services/`, the logo draws, Insights is marked current, and the metro animation runs in the article. |

Findings that change the plan:

- **The drafts vanish from the editor when the collection becomes MDX.** TinaCMS lists only files with the collection's extension. The rename of the seven articles moves from the cutover to task 6.1, in the same pull request as the collection switch.
- **The header ships 69.5 kB of JavaScript (gzip), not 45 kB.** React and its client runtime load on every blog page for one menu button. Task 3.3 decides between `client:idle` and a static header with a script of about 10 lines for the button.
- **Astro 7 renders Markdown with its own processor, `satteri`, in place of remark.** The plan needs no plugin, so nothing changes; a later remark plugin would need the unified processor switched on.
- **An insert replaces a selected block.** A new block stays selected after the insert, so a second insert overwrites it. The author clicks into a paragraph first. The README section for authors says so.
- **Wrapper content is a template field named `children`.** TinaCMS writes it between the tags and Astro passes it to the default slot.
- **npm 11 skips install scripts** for `esbuild`, `better-sqlite3`, `core-js` and `fsevents` and prints a warning. Both builds and the editor ran without them.
- The header change is in: `Header.tsx` takes `path`, and `SiteHeader.tsx` passes `usePathname()`. `next build` and `npm test` pass with it.

Not tested in the spike: the phone width, Safari and Firefox, and the GitHub workflow.

Review of the spike code, 4 December 2026, before group 2:

- Astro's `BASE_URL` ends with a slash under `trailingSlash: 'always'`, so links are built as `BASE_URL + slug + '/'`. The spike wrote a double slash; fixed.
- Two `Scene` blocks with the same animation loaded the script twice; the loader now keeps one request per file.
- The workflow runs on a push to `main` only, so a pull request cannot show that both builders pass. Task 2.4 adds a build-only run on pull requests.
- The seven drafts hold no `<` or `{` character, so the rename to `.mdx` needs no text change.

## Risks / Trade-offs

- [TinaCMS rewrites or drops hand-written blocks] → D13 tests it first. The fallback keeps every public requirement and narrows only the editing spec.
- [Two builders, one folder: a later Next.js change adds an `/insights` route and the outputs collide] → the build script fails when `out/insights/` exists before Astro runs.
- [TinaCMS lists Next.js 15.5 in its own manifest and the site is on 16.4] → the admin already runs here on 16.4; the spike checks the MDX collection on the same setup.
- [The staged build goes live: the workflow uploads all of `out/`, so `out/insights-next/` would be public and crawlable until cutover] → the workflow deletes the folder after the build and before the upload. The build still runs on every push, so a broken blog build still fails the run.
- [A change to the canvas scripts for the pause control breaks the homepage] → the change adds two methods and alters no existing path; `npm test` covers the scripts and the pull request checks `/` and `/process/`.
- [Two dev servers confuse authors] → one script starts both, and the README names the two addresses.
- [The header ships React to blog pages] → accepted in D9, measured in task 3.3.
- [Scroll-driven CSS is one month old in Firefox] → the final state is the default, so the cost of no support is a page without motion.
- [Shared CSS: a change to `globals.css` for a Next.js page breaks the blog] → the integration group adds the two Insights pages to the manual check list in the README.

## Migration Plan

1. All groups go on one branch and merge in one pull request, so the live site changes once. Task groups 1 to 6 land behind the existing pages: the Astro output is built and inspected, and the Next.js routes still serve `/insights/`. Until cutover the Astro build writes to `out/insights-next/`, so every commit on the branch builds. The workflow reads `BASE` and deletes a staged folder before it uploads the artifact, which matters only if the branch merges before the cutover commit.
2. Cutover is one commit: delete `src/app/insights/`, set `BASE` to `/insights`, add `public/robots.txt`.
3. Rollback is a revert of the merge. No article is published, so no external link depends on either renderer.

## Open Questions

None. Both were answered on 3 December 2026:

- The animations of the first published post are chosen after marketing updates the drafts. The block set in this change is the starting kit and grows by the D6 recipe.
- The homepage row does not preview a post's first block at launch. A later change can add it.

## Plan page

`openspec/changes/add-insights-blog-astro/plan.html`, built 3 December 2026. Artifact: https://claude.ai/artifact/G6dGZCjHKBoWUsQoCRMtGm (version 1, 3 December 2026).
Refreshed 3 December 2026: both open questions answered and closed.
Refreshed 4 December 2026: plan review applied. Wider spike (D13), staged build kept off the live site, fixture article (D16), publish date (D15), scope of `Scene` and the pause change (D6, D7), logo sprite and preview note (D9), `robots.txt` (D12).
Refreshed 4 December 2026: spike done, all six checks pass. Results and four plan changes are under "Spike results".
Refreshed 4 December 2026: review of the spike code. Task 2.4 gains a build on pull requests, and group 2 is scoped to the Astro project and the build.
Refreshed 4 December 2026: group 2 built on `feat/insights-astro-build`. Task 2.4 stays open until a pull request run shows the workflow pass.
Refreshed 4 December 2026: second review. One branch and one pull request, static header (D9), images for `Pinned` (D8), article images (D17), pause flag (D7), draft default, Open Graph tags, and six small fixes to the group 2 code.
