import type { APIRoute } from "astro";

// Production uses the stable Pages hostname until a custom domain is selected.
// Preview deployments intentionally keep this unset and remain noindex.
const siteUrl = import.meta.env.PUBLIC_SITE_URL?.replace(/\/$/, "");
const locales = [
  { code: "mr", hreflang: "mr-IN" },
  { code: "hi", hreflang: "hi-IN" },
  { code: "en", hreflang: "en-IN" }
];
const slugs = [
  "", "about", "bonafide-application", "case-brief", "case-study",
  "charge-handover", "contact", "correction-policy", "crime-guide",
  "criminal-laws", "disclaimer", "editorial-policy", "education", "family-tree", "self-declaration", "stamp-duty-calculator", "property-purchase-checklist",
  "agriculture", "government-employees", "gram-panchayat", "gramin-seva",
  "land", "land-record-area-reader", "land-share-calculator", "labour", "lawyer-desk",
  "leave-application", "legal", "legal-dictionary", "lost-docs",
  "maharashtra-services", "mutation-help", "noc-application",
  "number-to-words", "office", "police", "police-complaint",
  "police-duty-register", "police-services", "privacy",
  "retirement-checklist", "revenue", "rti", "scholarship-checklist",
  "service-book-correction", "sources", "tc-application", "terms",
  "text-tools", "tools", "transfer-application", "typing",
  "witness-notes"
];
const slugsByLocale: Record<string, string[]> = {
  mr: [...slugs, "font-converter"],
  hi: slugs,
  en: slugs
};

const xmlEscape = (value: string) =>
  value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const localizedPath = (locale: string, slug: string) =>
  slug ? `/${locale}/${slug}` : `/${locale}/`;

const entries = locales.flatMap((locale) =>
  slugsByLocale[locale.code].map((slug) => {
    const path = localizedPath(locale.code, slug);
    const availableAlternates = locales.filter((alternate) => slugsByLocale[alternate.code].includes(slug));
    const alternates = availableAlternates.map((alternate) =>
      `<xhtml:link rel="alternate" hreflang="${alternate.hreflang}" href="${xmlEscape(siteUrl + localizedPath(alternate.code, slug))}"/>`
    ).join("");
    const defaultAlternate = `<xhtml:link rel="alternate" hreflang="x-default" href="${xmlEscape(siteUrl + localizedPath("mr", slug))}"/>`;
    return `<url><loc>${xmlEscape(siteUrl + path)}</loc>${alternates}${defaultAlternate}</url>`;
  })
);

export const GET: APIRoute = () => {
  const body = siteUrl
    ? `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${entries.join("")}</urlset>`
    : `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>`;

  return new Response(body, {
    headers: { "Content-Type": "application/xml; charset=utf-8" }
  });
};
