// Where the blog is served. Astro and scripts/build-blog.mjs both read this.
// STAGED: until the cutover the blog builds to /insights-next, and the deploy workflow deletes that folder,
// so the Next.js pages keep serving /insights/. The cutover changes this one value to '/insights'.
export const BASE = '/insights-next';
