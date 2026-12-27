import type { APIRoute } from "astro";

const isPreviewBuild = Boolean(process.env.CF_PAGES_BRANCH && process.env.CF_PAGES_BRANCH !== "main");
const siteUrl = isPreviewBuild ? "" : (import.meta.env.PUBLIC_SITE_URL || "https://marathidesk.pages.dev").replace(/\/+$/, "");

export const GET: APIRoute = () => {
  // Preview pages must remain crawlable so search engines can read their noindex meta tag.
  // The empty preview sitemap and page-level noindex directives prevent indexing.
  const body = isPreviewBuild
    ? ["User-agent: *", "Allow: /", ""].join("\n")
    : siteUrl
      ? ["User-agent: *", "Allow: /", "", `Sitemap: ${siteUrl}/sitemap.xml`, ""].join("\n")
      : ["User-agent: *", "Disallow: /", ""].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
