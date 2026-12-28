import { createFileRoute } from "@tanstack/react-router";
import { COMPANIES } from "@/lib/catalog/data";
import { SITE_ORIGIN } from "@/lib/seo";
import { loadAllLiveRoles } from "@/lib/server/live";
import { SEO_HUBS } from "@/lib/seo/hubs";

function xmlEscape(s: string): string {
  return s
    .replace(/&/g, "&" + "amp;")
    .replace(/</g, "&" + "lt;")
    .replace(/>/g, "&" + "gt;")
    .replace(/"/g, "&" + "quot;");
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const staticPaths = [
          "",
          "/roles",
          "/gigs",
          "/talent",
          "/salaries",
          "/companies",
          "/learn",
          "/about",
          "/post",
          "/privacy",
          "/terms",
          "/search",
          "/pulse",
          "/hiring",
          "/jobs",
          ...SEO_HUBS.map((h) => `/jobs/${h.slug}`),
          ...COMPANIES.map((c) => `/companies/${c.slug}`),
        ];

        let rolePaths: string[] = [];
        try {
          const roles = await loadAllLiveRoles();
          // Cap keeps the sitemap bounded if boards explode; Google allows 50k/urlset.
          rolePaths = roles.slice(0, 5000).map((r) => `/roles/${r.slug}`);
        } catch {
          rolePaths = [];
        }

        const urls = [...staticPaths, ...rolePaths];
        const body =
          "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n" +
          "<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n" +
          urls
            .map((path) => `  <url><loc>${xmlEscape(SITE_ORIGIN)}${xmlEscape(path)}</loc></url>`)
            .join("\n") +
          "\n</urlset>";
        return new Response(body, {
          headers: {
            "content-type": "application/xml; charset=utf-8",
            "cache-control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
          },
        });
      },
    },
  },
});
