# Tasks

All groups go on one branch, `feat/insights-astro-build`, and merge in one pull request. Each numbered group is its own commit, and the build and the tests pass after each one. Group 1 is a spike: its branch is not merged. Its results land in design.md, and its Astro scaffold is the starting point of group 2. Group 2 takes the Astro project and the build from the spike branch and nothing else: the header change belongs to group 3, the article pages to group 4, the blocks to group 5 and the TinaCMS switch to group 6.

## 1. Spike: prove the editing model

- [x] 1.1 Scaffold a minimal Astro project in `blog/` on a throwaway branch with one article and one `Scene` block; verify `astro build` writes the article page
- [x] 1.2 Render the article with `<Content components={blocks} />` and no import in the MDX file; verify the built HTML contains the block's markup
- [x] 1.3 Switch the `insights` collection to MDX with three templates: `Scene` (settings only), a wrapper that holds rich text, and a block with a list of steps. Insert each through the TinaCMS menu and save; verify the saved file diff shows one clean tag per block, with its settings, its inner text and its list
- [x] 1.4 Write the same three blocks into an article by hand, open the article in TinaCMS, change a paragraph and save; verify `git diff` shows the paragraph change and no change to any block
- [x] 1.5 Run `next build` then `astro build` into `out/`; verify `npx serve out` serves `/`, `/services/` and the Astro article with working styles and assets
- [x] 1.6 Render `Header` and `Footer` in the Astro layout; verify a side-by-side screenshot with `/services/` shows the same header and footer
- [x] 1.7 Record each result under "Spike results" in design.md and, if 1.3 or 1.4 failed for a block shape, apply the D13 fallback for that shape to the `insights-editing` spec and to group 6; verify `openspec validate add-insights-blog-astro --strict` passes

## 2. Astro project and merged build

- [x] 2.1 Starting from the spike scaffold, add `blog/` as an npm workspace with `astro`, `@astrojs/mdx` and `@astrojs/react`, a `blog/tsconfig.json` and `.astro/` in `.gitignore`; verify `npm ci` at the root installs both projects from one lockfile
- [x] 2.2 Configure `site`, `base`, `trailingSlash` and `outDir` per D3, writing to `out/insights-next/` until cutover; verify `npm run build` produces `out/index.html` and `out/insights-next/index.html`
- [x] 2.3 Make the build script fail when the Astro target folder exists before Astro runs; verify by creating the folder by hand and seeing the build stop with a clear message
- [ ] 2.4 Add the Astro build to `.github/workflows/deploy.yml`, with a step that deletes `out/insights-next/` before the upload, and run the build job on pull requests without the upload and the deploy; verify the run on the pull request builds both, and the step that checks for `out/insights-next/` after the delete passes
- [x] 2.5 Document the two builders, the build order and the limit of the Astro preview (links to Next.js pages return not-found on port 4321; `npx serve out` shows the whole site) in `README.md`; verify the documented commands run as written

## 3. Shared look

- [ ] 3.1 Port the header change from the spike: `Header.tsx` takes a `path` prop, and `SiteHeader.tsx` passes `usePathname()`; verify `/services/` still marks its link as current and the menu button still opens on a phone width
- [ ] 3.2 Build the Astro base layout with `globals.css`, the `@fontsource` files, the skip link, the `LogoSymbol` sprite, `Header` and `Footer`; verify both logos draw and the Insights link is marked current on the blog pages
- [ ] 3.3 Render the header as static HTML and add the menu script from D9; verify the menu button opens and closes on a phone width with pointer and keyboard, `aria-expanded` follows it, and the blog pages load no React

## 4. Blog pages

- [ ] 4.1 Define the content collection and its front matter schema for `content/insights/`, with `date` required when `draft` is false; verify a file with a missing title, and a published file with no date, each fail the build with the file name in the message
- [ ] 4.2 Add the fixture article in `blog/src/fixtures/`, loaded only when `INSIGHTS_FIXTURES=1`; verify it builds with the flag, and a build without the flag has no file for it
- [ ] 4.3 Build the list page with the existing `.posts` card styles and the draft rule; verify drafts show "Coming soon" and are not links
- [ ] 4.4 Build the article page with the `.prose` styles and the publish date, and skip drafts in `getStaticPaths`; verify the fixture article renders with its date and a draft address returns the not-found page
- [ ] 4.5 Set the page title, the description, the canonical address and the Open Graph tags from the front matter, and link the feed in the page head; verify the built HTML of the fixture article carries each
- [ ] 4.6 Add the RSS feed, with the publish date on each item, and the sitemap without drafts; verify in a build with the flag that `rss.xml` and the sitemap list the fixture article and no draft
- [ ] 4.7 Extend `src/lib/content.ts` to read `.mdx` front matter; verify the homepage row shows the same seven cards after one file is renamed to `.mdx`

## 5. Animation blocks

- [ ] 5.1 Add the block registry and `scripts/test-blocks.mjs`, wired into `npm test`; verify the test fails for an unknown block name in an article, for a template without a component, and when the fixture's address is in `out/`
- [ ] 5.2 Add `pause()` and `resume()` to the handles in `src/anim-src/stream.js` and `src/anim-src/metro.js`, with a paused flag that the loop, the scroll observer and the tab-focus handler all respect; verify a paused animation stays still after it leaves and re-enters the viewport, `npm test` passes, and the animations on `/` and `/process/` run as before
- [ ] 5.3 Build `Scene` with lazy loading of `/anim/<name>.js`, a text description and the dev middleware from D7, and make `dev:blog` run `npm run anim` first; verify the metro animation runs in `astro dev` and in the built site, on a phone width as well, and does not start while below the fold
- [ ] 5.4 Add the pause control and the reduced-motion still state to `Scene`; verify with the keyboard, and with reduced motion switched on in the system settings
- [ ] 5.5 Build `Reveal` with CSS scroll-driven animation behind `@supports` and the reduced-motion query; verify the motion in Chrome and Safari, and that all content is visible with the feature switched off
- [ ] 5.6 Build `Pinned` with `position: sticky`, one `IntersectionObserver` and an optional image per step; verify an image in `public/insights/` shows in `astro dev` and in the built site, the visual changes at each step, on a phone width as well, and stays still with reduced motion on
- [ ] 5.7 Write the "Add a block" recipe in `AGENTS.md`, including where the script of a new animation goes; verify by following it to add a throwaway block and seeing `npm test` pass, then remove the block

## 6. TinaCMS editing

- [ ] 6.1 Rename the seven articles to `.mdx`, switch the `insights` collection to MDX with `draft: true` as the default for a new article, add the `date` field, set the media folder per D17 and add the templates for `Scene`, `Reveal` and `Pinned` from `tina/blocks.ts`; verify the editor lists all seven articles, each block appears in the insert menu, a saved date lands in the front matter, a new article starts as a draft, an uploaded image lands in `public/insights/`, the team photos keep their paths, and every draft still shows as "Coming soon" on `/insights/` and the homepage row
- [ ] 6.2 Add `npm run cms:blog`, which starts TinaCMS with both dev servers; verify an article saved in the editor shows in the Astro preview after a reload
- [ ] 6.3 Repeat the round trip from 1.4 for all three blocks; verify `git diff` shows no change to any block
- [ ] 6.4 Document the editing flow for authors in `README.md`, including that an insert replaces a selected block; verify a colleague can publish a test article from the text alone

## 7. Cutover and integration

- [ ] 7.1 Delete `src/app/insights/` and set `BASE` in `blog/base.mjs` to `/insights` in the same commit, and remove the staging text from the README; verify `out/insights/index.html` comes from Astro and no `out/insights-next/` remains
- [ ] 7.2 Add `public/robots.txt` with the `Sitemap:` line; verify `out/robots.txt` names `https://pantopix.ro/insights/sitemap-index.xml`
- [ ] 7.3 Check the built site end to end: homepage row links, header and footer on `/insights/` against `/services/`, feed, sitemap, a draft address; verify each against its spec scenario and note the result in the pull request
- [ ] 7.4 After the deploy, open pantopix.ro/insights/ on a phone and a desktop; verify the list, the header menu and the homepage row links work

## Workflow follow-up

- Run `/opsx:verify` and `/code-review` before each pull request.
- Archive the change after group 7 is merged and checked on the live site.
