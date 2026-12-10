import type { MetadataRoute } from "next";
import { siteRoutes, unlistedPublicRoutes } from "@/lib/routes";
import { archiveEvents } from "@/lib/communityArchive";
import { absoluteUrl } from "@/lib/seo";

export const revalidate = 300;

/**
 * No `lastModified`, `changeFrequency` or `priority`, on purpose. This used to stamp
 * every URL with `new Date()` — i.e. "changed just now" for every page on every
 * rebuild — which is untrue, and crawlers that catch a sitemap out on `lastmod`
 * stop trusting it. `lastmod` is optional; an honest omission beats an invented date.
 * Google ignores `changefreq` and `priority` outright.
 *
 * What's listed: every indexable page in `lib/routes.ts` (`siteRoutes` minus
 * `noIndex`), the public pages kept out of the nav (`unlistedPublicRoutes`), and the
 * speaker pages once the agenda is live.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = new Set<string>([
    ...siteRoutes.filter((route) => !route.noIndex).map((route) => route.href),
    ...unlistedPublicRoutes.map((route) => route.href),
    ...archiveEvents.map(({slug}) => `/events/${slug}`),
  ]);

  return [...paths].map((path) => ({ url: absoluteUrl(path) }));
}
