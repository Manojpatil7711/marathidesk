import type { APIRoute } from "astro";

// Build the sitemap from routes that actually exist in the localized page tree.
// Do not invent lastmod timestamps: Astro's static build does not expose each
// source file's last Git modification time. Omit lastmod until it can be supplied truthfully.
const isPreviewBuild = Boolean(process.env.CF_PAGES_BRANCH && process.env.CF_PAGES_BRANCH !== "main");
const siteUrl = isPreviewBuild ? "" : (import.meta.env.PUBLIC_SITE_URL || "https://marathidesk.pages.dev").replace(/\/+$/, "");
const localeMeta = {
  mr: { hreflang: "mr-IN" },
  hi: { hreflang: "hi-IN" },
  en: { hreflang: "en-IN" }
} as const;
type Locale = keyof typeof localeMeta;

const pageSources = import.meta.glob("./{mr,hi,en}/**/*.astro", { eager: true, query: "?raw", import: "default" });
const indexablePageKeys = Object.entries(pageSources)
  .filter(([, source]) => !/\bnoIndex\s*=\s*\{\s*true\s*\}/.test(String(source)))
  .map(([key]) => key);
const routeEntries = indexablePageKeys
  .map((key) => {
    const match = key.match(/^\.\/(mr|hi|en)\/(.*)\.astro$/);
    if (!match) return null;
    const locale = match[1] as Locale;
    const filePath = match[2];
    const slug = filePath === "index" ? "" : filePath.replace(/\/index$/, "");
    const path = slug ? `/${locale}/${slug}` : `/${locale}/`;
    return { locale, slug, path };
  })
  .filter((entry): entry is { locale: Locale; slug: string; path: string } => Boolean(entry))
  .sort((a, b) => a.path.localeCompare(b.path));

const routeKeys = new Set(routeEntries.map((entry) => `${entry.locale}:${entry.slug}`));
const xmlEscape = (value: string) =>
  value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const buildEntry = (entry: (typeof routeEntries)[number]) => {
  const alternates = routeEntries
    .filter((candidate) => candidate.slug === entry.slug)
    .map((candidate) =>
      `<xhtml:link rel="alternate" hreflang="${localeMeta[candidate.locale].hreflang}" href="${xmlEscape(siteUrl + candidate.path)}"/>`
    ).join("");
  const defaultLocale = routeKeys.has(`mr:${entry.slug}`) ? "mr" : entry.locale;
  const defaultPath = entry.slug ? `/${defaultLocale}/${entry.slug}` : `/${defaultLocale}/`;
  const defaultAlternate = `<xhtml:link rel="alternate" hreflang="x-default" href="${xmlEscape(siteUrl + defaultPath)}"/>`;
  return `<url><loc>${xmlEscape(siteUrl + entry.path)}</loc>${alternates}${defaultAlternate}</url>`;
};

export const GET: APIRoute = () => {
  const body = siteUrl
    ? `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${routeEntries.map(buildEntry).join("")}</urlset>`
    : `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>`;
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
