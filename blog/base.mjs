// Where the blog is served. Astro, scripts/build-blog.mjs and the deploy workflow all read this.
// STAGED: until the cutover the blog builds to /insights-next, and the deploy workflow deletes that folder,
// so the Next.js pages keep serving /insights/.
// The cutover is two changes in one commit: set this to '/insights' and delete src/app/insights/.
// With only the first, the build stops, because Next.js still writes out/insights/.
export const BASE = '/insights-next';
