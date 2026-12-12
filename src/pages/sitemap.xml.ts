import type { APIRoute } from "astro";

// Do not publish preview-host URLs as canonical sitemap entries.
// Set PUBLIC_SITE_URL to the final verified custom domain before enabling indexing.
const siteUrl = import.meta.env.PUBLIC_SITE_URL?.replace(/\/$/, "");
const locales = ["mr", "hi", "en"];
const slugs = [
  "", "about", "bonafide-application", "case-brief", "case-study",
  "charge-handover", "contact", "correction-policy", "crime-guide",
  "criminal-laws", "disclaimer", "editorial-policy", "education",
  "agriculture", "government-employees", "gram-panchayat", "gramin-seva",
  "land", "land-share-calculator", "labour", "lawyer-desk",
  "leave-application", "legal", "legal-dictionary", "lost-docs",
  "maharashtra-services", "mutation-help", "noc-application",
  "number-to-words", "office", "police", "police-complaint",
  "police-duty-register", "police-services", "privacy",
  "retirement-checklist", "revenue", "rti", "scholarship-checklist",
  "service-book-correction", "sources", "tc-application", "terms",
  "text-tools", "tools", "transfer-application", "typing",
  "witness-notes", "pdf-tools"
];

const paths = siteUrl
  ? ["/", ...locales.flatMap((locale) =>
      slugs.map((slug) => slug ? `/${locale}/${slug}` : `/${locale}/`)
    )]
  : [];

export const GET: APIRoute = () => {
  const urls = paths.map((path) => `<url><loc>${siteUrl}${path}</loc></url>`).join("");
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`;
  return new Response(body, {
    headers: { "Content-Type": "application/xml; charset=utf-8" }
  });
};
