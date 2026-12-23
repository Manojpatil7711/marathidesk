import type { APIRoute } from "astro";

const isPreviewBuild = Boolean(process.env.CF_PAGES_BRANCH && process.env.CF_PAGES_BRANCH !== "main");
const siteUrl = isPreviewBuild ? "" : import.meta.env.PUBLIC_SITE_URL?.replace(/\/$/, "");

export const GET: APIRoute = () => {
  const body = siteUrl
    ? ["User-agent: *", "Allow: /", "", `Sitemap: ${siteUrl}/sitemap.xml`, ""].join("\n")
    : ["User-agent: *", "Disallow: /", ""].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
