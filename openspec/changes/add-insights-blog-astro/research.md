# Keep the blog inside your Next.js app

**Pantopix needs no separate blog engine. The best match is an MDX pipeline inside the existing Next.js 16 static export, edited through the TinaCMS already in the repo, with CSS scroll-driven animations as the default effect layer and your hand-written canvas code wrapped as client components.** This path meets all three requirements. Every part is OSI open source (Next.js MIT, `@next/mdx` MIT, `@mdx-js/mdx` MIT, TinaCMS Apache-2.0). The blog reuses the site's own header, footer and hand-written CSS, so it looks the same by construction. Posts embed animations as `<Animation ... />` tags in MDX, and Tina's rich-text `templates` give editors a form for the props. The closest standalone rival is Astro (MIT, 7.4.13 on 2026-11-18, MDX with `client:visible` islands), but it adds a second toolchain, a merged deploy and a duplicated header and footer for no gain you cannot get in-app. Three things are free but not OSI open source and need a decision: GSAP, the Outstatic CMS and the Rive editor. Four questions still need a test spike before you commit (listed at the end).

## Build-time MDX runs on a static export with no extra server

Next.js documents that under `output: 'export'`, Server Components run during `next build` like traditional static generation. Dynamic routes need `generateStaticParams()`, and rewrites, ISR, Server Actions and the default image loader are out ([Next.js static exports](https://nextjs.org/docs/app/guides/static-exports)). A `[slug]/page.tsx` that compiles MDX at build time therefore fits, and it ships plain HTML to GitHub Pages. Browser-only APIs such as `window` and canvas are unavailable during prerender, so each animation must be a Client Component that starts in `useEffect`. Your canvas code already follows that shape.

The existing `/insights/` section renders Markdown with `marked`. That works for prose but cannot embed a component. Replacing it with MDX means posts can `import` a component or use a mapped tag. The table lists the realistic engines, with licence and late-2026 status.

| Option | Licence | 2026 status | Fit |
|---|---|---|---|
| `@next/mdx` 16.4.6 | MIT | Released 2026-11-09, versioned with Next | Best default. Dynamic import plus `generateStaticParams`; frontmatter needs a plugin; Turbopack plugins must be string names ([Next.js MDX guide](https://nextjs.org/docs/app/guides/mdx)) |
| `@mdx-js/mdx` 3.1.1 | MIT | Last release 2025-08-29, repo pushed 2026-11-25, 19.9k stars | Low-churn core compiler, no framework glue ([npm](https://registry.npmjs.org/@mdx-js/mdx)) |
| `next-mdx-remote-client` 2.1.12 | MPL-2.0 | Active, single maintainer, tested on Next 15 and 16 | Works, bus factor of one ([GitHub](https://github.com/ipikuka/next-mdx-remote-client)) |
| `next-mdx-remote` 6.0.0 | MPL-2.0 | **Archived**, "no longer supported" | Avoid ([GitHub](https://github.com/hashicorp/next-mdx-remote)) |
| Velite 0.4.0 / Content Collections 0.15.3 | MIT | Active; Velite is pre-1.0 | Typed index and tags layer on top of MDX |
| `contentlayer` / `contentlayer2` | MIT | Unmaintained since 2023 / no 2026 activity | Avoid |
| Markdoc | MIT | Active, `@markdoc/next.js` 0.7.0 | Registered tags instead of imports; a different authoring syntax |
| Fumadocs, Nextra 4 | MIT | Fumadocs very active; Nextra's last release was 2025-12-04 | Docs-oriented themes; Nextra 4 ships `nextra-theme-blog` plus a static-export guide; headless Fumadocs use is unconfirmed |

The headless group (`@next/mdx`, `@mdx-js/mdx`, Velite, Content Collections, Markdoc) suits a site with hand-written CSS and no Tailwind. The popular starters assume Tailwind. `timlrx/tailwind-nextjs-starter-blog` sits on contentlayer2 and Next 15, and the Vercel blog example uses the archived `next-mdx-remote` ([GitHub](https://github.com/timlrx/tailwind-nextjs-starter-blog)). Treat them as plumbing references for feeds and sitemaps only. For that plumbing, a `force-static` GET route handler can emit `feed.xml` (the `feed` package, MIT, 6.0.0, July 2026), and `next/og` image routes are static by default. The `reading-time` package is frozen since 2021, so write that function yourself.

MDX is code. The MDX docs say it is safe only if you trust your authors ([MDX getting started](https://mdxjs.com/docs/getting-started/)). Compile at build time, never evaluate in the browser, and the CSP needs no `unsafe-eval`. The residual risk is a Tina editor with commit rights who can inject JSX, so whitelist the component map.

## TinaCMS already does the editor job, with a hosting catch

Tina's `rich-text` field takes `templates` that "embed custom React components." Each template has a `name` and `fields`, and those fields become the component's props. Rendering uses a `components` map whose keys match the template names ([Tina rich-text reference](https://tina.io/docs/reference/types/rich-text), [templates](https://tina.io/docs/reference/templates)). That is the "insert animation block from a menu, set its props" flow you asked for, in a tool you already configured. `tinacms` is Apache-2.0, at 3.15.2 (2026-11-09), and the repo had a push on 2026-11-27 ([npm](https://registry.npmjs.org/tinacms/latest), [GitHub](https://api.github.com/repos/tinacms/tinacms)).

The catch is production editing. Tina's own static-export guide says the setup requires Tina Cloud, with a client ID and token at build time ([Tina Cloudflare Pages guide](https://tina.io/docs/tinacloud/deployment-options/cloudflare-pages)). Self-hosting needs a Node serverless function, a database and an auth provider, which GitHub Pages cannot run ([Tina self-hosted overview](https://tina.io/docs/self-hosted/overview)). Local editing with `tinacms dev` needs neither, and `tinacms build --local` is documented as useful for static builds ([Tina CLI overview](https://tina.io/docs/cli-overview)). Tina Cloud's free plan covers 2 users and 100 GB per month, and Team costs $24 per project per month ([Tina pricing](https://tina.io/pricing)). The Cloud backend is a hosted vendor service. I found no evidence it is open source, so do not count it as such.

You can cut the build dependency. If the blog reads `.mdx` files directly with `@next/mdx` and Tina serves only as the editor, the Next build needs no Cloud token. Content stays plain MDX in git, so lock-in is low. The one real coupling is prop names: renaming a prop later means migrating content under any CMS.

No alternative beats this on fit. Keystatic (MIT, 0.6.10, pushed 2026-11-17) has the best component model, but its GitHub mode needs Node API routes and a GitHub App, and a user hit a static-export error on its admin route ([Keystatic GitHub mode](https://keystatic.com/docs/github-mode), [discussion 1388](https://github.com/Thinkmill/keystatic/discussions/1388)). Decap (MIT, 3.18.0) and Sveltia (MIT, v5.0.2 on 2026-11-27) work on static hosts and Sveltia signs in with a personal access token. Neither documents MDX or JSX support; a custom editor component regex-maps a tag to a form and round-trips plain text ([Decap custom widgets](https://decapcms.org/docs/custom-widgets/)). Pages CMS (MIT) has no component blocks. Front Matter CMS (MIT, a VS Code extension) is local-only and its MDX snippet support is unverified. Switching away from Tina saves the Cloud dependency only if you give up typed prop forms.

## Standalone engines are open source but duplicate work you already did

Astro, Eleventy, Hugo, Jekyll, Docusaurus, Zola, Hexo and VitePress all emit static files and can build under a `/blog/` base path. GitHub Pages serves one artifact, so a standalone blog means copying its output into `out/blog/` inside one workflow ([GitHub Docs](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)). That merge is an inference from standard Pages mechanics. I did not test it.

| Engine | Licence | 2026 status | Component-in-post support |
|---|---|---|---|
| Astro | MIT | 7.4.13 (2026-11-18), 64k stars; Cloudflare acquired the company on 2026-01-16 and promised to keep MIT | MDX plus islands, `<Comp client:visible />` ([Astro MDX](https://docs.astro.build/en/guides/integrations-guide/mdx/)) |
| Eleventy | MIT | 3.1.8 (2026-11-03); v4 is alpha | `<is-land>` wrapper, about 1.79 kB ([11ty/is-land](https://github.com/11ty/is-land)) |
| Hugo | Apache-2.0 | 0.170.1 (2026-11-17) | Shortcodes only, no component model |
| Jekyll | MIT | Last release 4.4.1 in January 2025; Pages pins 3.10.0 | Raw HTML only; weak choice |
| Docusaurus | MIT | 3.10.2 (2026-07-10) | React MDX, but its navbar and footer theme fights your design |
| Zola | EUPL-1.2 | 0.23.6 (2026-09-12) | Shortcodes; copyleft licence, my notes say it was MIT earlier and the change is unexplained |
| Ghost | MIT | 6.79.0 (2026-11-24) | Full admin and WYSIWYG, but needs Node and MySQL; static export is third-party only |
| Gatsby | MIT | Last release 2026-02-10 | In effect maintenance mode; skip |

Astro is the strongest standalone fit. Its islands load an animation lazily, and the hand-written canvas code ports as a web component. Matching your header, footer and typography costs an estimated 1 to 3 days, which is my inference with no timing measurement. The duplicate-markup problem remains forever: the header lives in two codebases. Ghost is the only option with a polished editor, and it needs a server and database, which breaks your no-server setup. Nothing among these engines is source-available but not OSI, though WordPress is a GPL-family PHP application and is out on hosting grounds.

Choose Astro only if you later want the blog on its own subdomain with its own release cadence. For a blog that must look like the site and share its animation code, the in-app path wins on effort and on consistency.

## CSS covers most scroll effects, and one popular library is not open source

Scroll-driven animations now run in all three engines: Chrome and Edge 115, Safari 26 (15 September 2025) and Firefox 159 (27 October 2026). Baseline lists the feature as "Newly available" since 2026-10-27, and caniuse puts global support at **89.12%** ([web-features explorer](https://web-platform-dx.github.io/web-features-explorer/features/scroll-driven-animations), [caniuse](https://caniuse.com/mdn-css_properties_animation-timeline_scroll)). Reveal, parallax and progress bars need zero JavaScript. Firefox 159 is one month old, so guard the rules with `@supports (animation-timeline: view())` and `@media (prefers-reduced-motion: no-preference)`, and make the visible final state the default. Unsupported browsers then show static content. Skip the polyfill: flackr/scroll-timeline (Apache-2.0) last saw a push in August 2024.

For what CSS cannot do, the libraries below are all OSI licensed and, except where marked, active in 2026.

| Tool | Licence | Status | Use it for |
|---|---|---|---|
| Motion 14.14.0 | MIT | Released 2026-11-13 | React tweens, springs, `useScroll`, `whileInView`; core `animate` about 3 kB, `motion` component about 43 kB ([Motion bundle docs](https://motion.dev/docs/react-reduce-bundle-size)) |
| Anime.js 4.5.0 | MIT | 2026-06-22 | Timeline-heavy blocks without React; `onScroll()` observer |
| Lenis 1.3.29 | MIT | Released 2026-11-26 | Smooth scroll only; adds JS and a scroll-hijack feel, so likely skip |
| dotLottie web 0.83.2 | MIT | 2026-11-12 | After Effects exports; Rust and WASM engine, SSR-safe |
| Rive runtimes 2.55.1 | MIT | 2026-11-23 | Interactive state-machine blocks; about 90 kB gzip |
| Scrollama 3.2.0 | MIT | Last release 2022 | Pinned steps; a 30-line IntersectionObserver replaces it (inference) |
| Theatre.js 0.7.2 | Apache-2.0 | Last release May 2024 | Stale; skip |
| three 0.187.0 / R3F 9.8.2 | MIT | Active | Real 3D only; heavy |

The flags. **GSAP** (3.15.1, including ScrollTrigger and SplitText) has been free for commercial use since April 2025, but under Webflow's custom "Standard 'no charge' license," which is not OSI approved. Webflow can amend it, and it forbids use in tools that compete with Webflow's animation products ([GSAP licence](https://gsap.com/community/standard-license/)). Risk to a company blog is low, yet it fails a strict open-source rule, so exclude it. **Rive's editor** is closed, though the runtimes are MIT. The free plan stamps a splash screen on exports, and a no-splash plan starts at $9 per seat per month ([Rive pricing](https://rive.app/pricing)). **Motion+** (a paid $399 one-time add-on) holds some code under its own licence, but the free core is MIT ([Motion+](https://motion.dev/plus)). **Outstatic**, a Next.js CMS, moved to the Functional Source License from v1.5. That is source-available, converts to Apache 2.0 after two years and is not OSI open source ([Outstatic licence](https://outstatic.com/docs/license)). I did not re-verify Directus (believed BSL 1.1) or the Strapi enterprise parts, but both need a server anyway.

Accessibility is a requirement, not polish. WCAG 2.2 SC 2.2.2 (Level A) needs a pause, stop or hide control for auto-starting motion longer than 5 seconds that runs beside other content ([W3C](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)). Looping canvas, Lottie or Rive blocks need a visible pause button or a play-on-interaction rule, and `requestAnimationFrame` loops should check `prefers-reduced-motion` (97.35% support).

## Recommended build and the tests that remain

Build the blog as a section of the Next.js app. Use `@next/mdx` (or `@mdx-js/mdx` compiled in a server page) for posts, with a whitelisted `mdx-components.tsx`. Keep Tina in local-first mode: edit MDX on a laptop, commit, let GitHub Actions build. Add Tina Cloud's free tier only when a second, non-technical editor needs browser editing. Write animation blocks as Client Components. Use native CSS scroll-driven animations for reveal and parallax, a small IntersectionObserver for pinned steps, and wrap the current canvas scripts as `<Animation name="..." />` blocks with a pause control. Add Motion (MIT) only where CSS falls short, and dotLottie only for authored vector art. Add Velite or Content Collections later if tags and typed indexes become a chore. Skip GSAP, Outstatic, contentlayer and `next-mdx-remote`.

Open questions that still need a test:

1. **Tina round trip.** Does `tinacms` 3.15 with CLI 4.0.5 save an `<Animation name="x" speed={2} />` tag as clean MDX that your pipeline reads? No Tina doc snippet was retrievable, and its serializer may rewrite hand-written JSX. Check on Next 16, since Tina lists Next 15.5 in its own manifest.
2. **Tina without Cloud.** Does `tinacms build --local` work under `output: 'export'` on GitHub Pages, and what does production `/admin` do? The docs imply remote editing needs Cloud, but no page states it.
3. **Turbopack and MDX plugins.** `@next/mdx` under Turbopack accepts only string plugin names with serialisable options. Confirm that frontmatter, GFM and Shiki (via `rehype-pretty-code` 0.14.6) work in your build. Also confirm that `sitemap.ts` and `next/og` images emit under export, which the docs do not state.
4. **Canvas blocks in prerender.** Does a client canvas component hydrate cleanly inside static MDX output, with scroll-linked CSS correct on Firefox 158 and older, the cohort without support? Real Firefox 159 uptake is unknown.

A smaller check: confirm the `/insights/` URLs and any existing links keep working when `marked` is replaced.

## Conclusion

The research moved the question from "which blog engine" to "which MDX plumbing and which editor." The 2026 ecosystem has settled that: the build-time MDX route in Next.js 16 is supported, the archived and unmaintained packages are easy to name, and Firefox 159 closed the last gap for CSS scroll-driven animations. The real risk sits in two seams. One is the Tina to MDX to component-map chain, which holds all the editor value and has no vendor-confirmed example. The other is the Cloud dependency for remote editing.

The licence screen gave a clean split. The core stack is OSI open source throughout, and the three exceptions (GSAP, Outstatic, the Rive editor) each have an open substitute: CSS and Motion, Tina, and dotLottie. If the spike in questions 1 and 2 fails, the fallback is Astro, which pays a second toolchain and a duplicated header to get a proven MDX island model.
