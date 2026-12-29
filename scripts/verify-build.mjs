import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const dist = path.resolve("dist");
const isPreviewBuild = Boolean(process.env.CF_PAGES_BRANCH && process.env.CF_PAGES_BRANCH !== "main");
const siteUrl = (process.env.PUBLIC_SITE_URL || (isPreviewBuild ? process.env.CF_PAGES_URL : "https://marathidesk.pages.dev"))?.replace(/\/+$/, "");
const fail = (message) => {
  console.error(`BUILD CHECK FAILED: ${message}`);
  process.exit(1);
};

if (!siteUrl) fail("PUBLIC_SITE_URL is missing; refusing to validate an empty sitemap.");

const collectHtml = (directory) =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    return entry.isDirectory() ? collectHtml(fullPath) : entry.isFile() && entry.name.endsWith(".html") ? [fullPath] : [];
  });

const expectedUrls = [];
const localizedHtml = [];
for (const locale of ["mr", "hi", "en"]) {
  const localeDir = path.join(dist, locale);
  if (!existsSync(localeDir)) fail(`Missing locale output: ${locale}`);
  for (const file of collectHtml(localeDir)) {
    const relative = path.relative(dist, file).split(path.sep).join("/");
    const parts = relative.split("/");
    const isIndexFile = parts.at(-1) === "index.html";
    const urlPath = isIndexFile ? `/${parts.slice(0, -1).join("/")}/` : `/${relative.replace(/\.html$/, "")}`;
    const html = readFileSync(file, "utf8");
    const robotsMeta = html.match(/<meta name="robots" content="([^"]+)"/i)?.[1] || "";
    const noindex = /noindex/i.test(robotsMeta);
    if (!noindex) expectedUrls.push(siteUrl + urlPath);
    localizedHtml.push({ file, url: siteUrl + urlPath, noindex });
  }
}

const sitemapPath = path.join(dist, "sitemap.xml");
const robotsPath = path.join(dist, "robots.txt");
if (!existsSync(sitemapPath)) fail("dist/sitemap.xml was not generated.");
if (!existsSync(robotsPath)) fail("dist/robots.txt was not generated.");

const xml = readFileSync(sitemapPath, "utf8");
const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
if (!xml.includes("<urlset") || (!isPreviewBuild && locs.length === 0)) fail("Sitemap is empty or malformed.");
if (isPreviewBuild && locs.length > 0) fail("Preview sitemap must stay empty while every preview page is noindex.");
if (new Set(locs).size !== locs.length) fail("Sitemap contains duplicate URL entries.");
if (locs.some((url) => !url.startsWith(siteUrl + "/"))) fail("Sitemap contains a URL outside the production hostname.");
const noindexUrls = localizedHtml.filter((page) => page.noindex).map((page) => page.url);

// Validate the sitemap's XML structure and its complete, reciprocal language map.
// Sitemap alternates are checked independently of the HTML head tags below.
const urlBlocks = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((match) => match[1]);
if (urlBlocks.length !== locs.length) fail("Sitemap URL blocks and loc elements do not match.");
if (locs.length > 50000) fail("Sitemap exceeds the 50,000 URL limit.");
if (!xml.includes('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"')) fail("Sitemap protocol namespace is missing.");
const hasXhtmlNamespace = xml.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"') || xml.includes("xmlns:xhtml='http://www.w3.org/1999/xhtml'");
if (!isPreviewBuild && !hasXhtmlNamespace) fail("Sitemap XHTML namespace is missing for language alternates.");
if (/&(?!amp;|quot;|lt;|gt;|apos;|#\d+;|#x[0-9a-f]+;)/i.test(xml)) fail("Sitemap contains an unescaped XML ampersand.");

const decodeXml = (value) => value
  .replaceAll("&amp;", "&")
  .replaceAll("&quot;", '"')
  .replaceAll("&lt;", "<")
  .replaceAll("&gt;", ">")
  .replaceAll("&apos;", "'");
const sitemapEntries = new Map();
for (const block of urlBlocks) {
  const entryLocs = [...block.matchAll(/<loc>([\s\S]*?)<\/loc>/g)].map((match) => decodeXml(match[1]));
  if (entryLocs.length !== 1) fail("Each sitemap URL entry must contain exactly one loc element.");
  const loc = entryLocs[0];
  const alternateTags = [...block.matchAll(/<xhtml:link\b([^>]*)\/>/g)].map((match) => match[1]);
  const alternates = new Map();
  for (const attributes of alternateTags) {
    const hreflang = attributes.match(/\bhreflang="([^"]+)"/)?.[1];
    const href = attributes.match(/\bhref="([^"]+)"/)?.[1];
    const rel = attributes.match(/\brel="([^"]+)"/)?.[1];
    if (rel !== "alternate" || !hreflang || !href) fail("Sitemap contains a malformed language alternate.");
    if (alternates.has(hreflang)) fail("Sitemap contains duplicate hreflang " + hreflang + " for " + loc + ".");
    alternates.set(hreflang, decodeXml(href));
  }
  if (!alternates.has("x-default")) fail("Sitemap entry is missing its x-default alternate: " + loc + ".");
  sitemapEntries.set(loc, alternates);
}

const routeInfo = (url) => {
  let parsed;
  try { parsed = new URL(url); } catch { fail("Sitemap contains an invalid URL: " + url); }
  const match = parsed.pathname.match(/^\/(mr|hi|en)\/(.*)$/);
  if (!match) fail("Sitemap URL is outside a supported locale route: " + url);
  return { locale: match[1], slug: match[2].replace(/\/$/, "") };
};
const languageCodes = { mr: "mr-IN", hi: "hi-IN", en: "en-IN" };
const groupedRoutes = new Map();
for (const loc of locs) {
  const info = routeInfo(loc);
  const group = groupedRoutes.get(info.slug) || [];
  group.push({ loc, ...info });
  groupedRoutes.set(info.slug, group);
}
for (const loc of locs) {
  const current = routeInfo(loc);
  const group = groupedRoutes.get(current.slug) || [];
  const alternates = sitemapEntries.get(loc);
  const expectedLanguages = new Set(group.map((item) => languageCodes[item.locale]));
  const actualLanguages = new Set([...alternates.keys()].filter((language) => language !== "x-default"));
  if (expectedLanguages.size !== actualLanguages.size || [...expectedLanguages].some((language) => !actualLanguages.has(language))) {
    fail("Sitemap language alternates do not exactly match the available localized pages for " + loc + ".");
  }
  for (const item of group) {
    if (alternates.get(languageCodes[item.locale]) !== item.loc) {
      fail("Sitemap language alternate is missing or points to the wrong localized URL for " + loc + ".");
    }
  }
  const defaultLocale = group.some((item) => item.locale === "mr") ? "mr" : current.locale;
  const defaultEntry = group.find((item) => item.locale === defaultLocale);
  if (!defaultEntry || alternates.get("x-default") !== defaultEntry.loc) {
    fail("Sitemap x-default does not point to the preferred available locale for " + loc + ".");
  }
}
if (locs.some((url) => noindexUrls.includes(url))) fail("Sitemap contains a page marked noindex.");

const expectedSet = new Set(expectedUrls);
const actualSet = new Set(locs);
const missing = expectedUrls.filter((url) => !actualSet.has(url));
const unexpected = locs.filter((url) => !expectedSet.has(url));
if (missing.length || unexpected.length) {
  fail(`Sitemap does not match generated pages. Missing: ${missing.length}; unexpected: ${unexpected.length}.`);
}

const requiredFarmerRoutes = [
  "/mr/krushi-arj",
  "/mr/shetrasta-magni-arj-tahsildar",
  "/mr/sahamatipatra-consent-letter-marathi",
  "/mr/grampanchayat-namuna-8-utara-arj",
  "/mr/e-pik-pahani-durusti-arj",
  "/mr/shetjamin-mojani-arj",
  "/mr/pik-nuksan-panchanama-vima-arj"
];
if (!isPreviewBuild) {
  for (const route of requiredFarmerRoutes) {
    if (!locs.includes(siteUrl + route)) fail("Farmer application route is missing from sitemap: " + route);
  }
}

const farmerFormFiles = [
  "shetrasta-magni-arj-tahsildar.astro",
  "sahamatipatra-consent-letter-marathi.astro",
  "grampanchayat-namuna-8-utara-arj.astro",
  "e-pik-pahani-durusti-arj.astro",
  "shetjamin-mojani-arj.astro",
  "pik-nuksan-panchanama-vima-arj.astro"
];
for (const filename of farmerFormFiles) {
  const source = readFileSync(path.resolve("src", "pages", "mr", filename), "utf8");
  if (!source.includes("DraftBuilder") || !source.includes("const fields=") || !source.includes("const template=")) {
    fail("Farmer application is missing its generator, field schema, or draft template: " + filename);
  }
  const keys = [...source.matchAll(/key:"([^"]+)"/g)].map((match) => match[1]);
  if (!keys.length || new Set(keys).size !== keys.length) fail("Farmer application has missing or duplicate field keys: " + filename);
  const templateMatch = source.match(/const template="([\s\S]*?)";/);
  if (!templateMatch) fail("Farmer application template could not be validated: " + filename);
  const placeholders = [...templateMatch[1].matchAll(/\{\{([^{}]+)\}\}/g)].map((match) => match[1]);
  const unknown = [...new Set(placeholders.filter((key) => !keys.includes(key)))];
  const unused = [...new Set(keys.filter((key) => !placeholders.includes(key)))];
  if (unknown.length || unused.length) fail("Farmer application field/template mismatch in " + filename + ". Unknown: " + unknown.join(", ") + "; unused: " + unused.join(", "));
}

for (const { file, url } of localizedHtml) {
  const html = readFileSync(file, "utf8");
  const canonicalTag = [...html.matchAll(/<link\b[^>]*>/gi)].map((match) => match[0]).find((tag) => /\brel=["']canonical["']/i.test(tag));
  const canonical = canonicalTag?.match(/\bhref=["']([^"']+)["']/i)?.[1];
  const canonicalUrl = canonical ? new URL(canonical) : null;
  const expectedUrl = new URL(url);
  if (!canonicalUrl || canonicalUrl.href !== expectedUrl.href) fail("Canonical URL must exactly match the sitemap URL, including trailing-slash policy, in " + path.relative(dist, file) + ".");
  const isLocaleHomepage = /^\/(mr|hi|en)\/$/.test(expectedUrl.pathname);
  if (isLocaleHomepage ? !expectedUrl.pathname.endsWith("/") : expectedUrl.pathname.endsWith("/")) {
    fail("Unexpected trailing-slash policy in " + path.relative(dist, file) + ".");
  }
  const alternateTags = [...html.matchAll(/<link\b[^>]*>/gi)].map((match) => match[0]).filter((tag) => /\brel="alternate"/i.test(tag) && /\bhreflang=/i.test(tag));
  if (alternateTags.length < 2) fail(`Missing language alternates in ${path.relative(dist, file)}.`);
  for (const tag of alternateTags) {
    const href = tag.match(/\bhref="([^"]+)"/i)?.[1];
    if (!href) fail(`Hreflang URL is missing in ${path.relative(dist, file)}.`);
    const alternateUrl = new URL(href);
    if (alternateUrl.origin !== siteUrl) fail(`Hreflang points outside the production hostname in ${path.relative(dist, file)}.`);
    const alternatePath = alternateUrl.pathname;
    const alternateFile = alternatePath.endsWith("/")
      ? path.join(dist, alternatePath.replace(/^\/+/, ""), "index.html")
      : path.join(dist, `${alternatePath.replace(/^\/+/, "")}.html`);
    if (!existsSync(alternateFile)) fail(`Hreflang points to a missing localized route: ${alternateUrl.pathname}.`);
  }}

const robots = readFileSync(robotsPath, "utf8");
if (!robots.includes("User-agent: *")) fail("robots.txt is missing a user-agent group.");
if (isPreviewBuild) {
  if (!robots.includes("Allow: /") || /Disallow:\s*\//i.test(robots)) fail("Preview robots.txt must allow crawling so crawlers can read page-level noindex directives.");
  if (/^Sitemap:/im.test(robots)) fail("Preview robots.txt must not advertise a sitemap.");
  if (localizedHtml.some((page) => !page.noindex)) fail("Every localized Preview HTML page must contain a noindex directive.");
} else {
  if (!robots.includes("Allow: /")) fail("robots.txt does not allow crawling.");
  if (!robots.includes(`Sitemap: ${siteUrl}/sitemap.xml`)) fail("robots.txt does not point to the production sitemap.");
  if (/Disallow:\s*\//i.test(robots)) fail("robots.txt blocks the entire site.");
}

const verificationPath = path.join(dist, "google37a46c4e54d79e25.html");
if (!existsSync(verificationPath)) fail("Google Search Console verification file is missing from dist root.");
if (readFileSync(verificationPath, "utf8").trim() !== "google-site-verification: google37a46c4e54d79e25.html") {
  fail("Google Search Console verification file has unexpected content.");
}

for (const locale of ["mr", "hi", "en"]) {
  const directorySource = readFileSync(path.resolve("src", "pages", locale, "tools.astro"), "utf8");
  if (!directorySource.includes("function normalizeSearchText") || !directorySource.includes("terms.every")) {
    fail(`Tool directory search is missing Unicode-aware all-term matching for /${locale}/tools.`);
  }
  if (!directorySource.includes("tool-search-empty") || !directorySource.includes("tool-search-status")) {
    fail(`Tool directory search feedback is missing for /${locale}/tools.`);
  }
}
const fontConverterSource = readFileSync(path.resolve("src", "pages", "mr", "font-converter.astro"), "utf8");
if (!fontConverterSource.includes("Kruti Dev 010") || !fontConverterSource.includes("SHREE-DEV-0714") || !fontConverterSource.includes("word/document.xml") || !fontConverterSource.includes("Browser-only")) {
  fail("Marathi font converter page is missing Kruti Dev, Shree-Dev-0714, DOCX, or browser-only safeguards.");
}
for (const file of [
  "public/vendor/padma/Padma.js",
  "public/vendor/padma/Syllable.js",
  "public/vendor/padma/parser.js",
  "public/vendor/padma/DynamicFontParser.js",
  "public/vendor/padma/Unicode_Shared.js",
  "public/vendor/padma/Devanagari.js",
  "public/vendor/padma/Shree_Dev_0714.js",
  "public/vendor/padma/shree-converter.js",
  "public/vendor/padma/THIRD-PARTY-NOTICES.md",
  "public/vendor/padma/GPL-2.0-or-later.txt",
  "LICENSES/GPL-2.0-or-later.txt",
  "scripts/test-shree-dev-0714.mjs"
]) {
  if (!existsSync(path.resolve(file))) fail("Missing Shree-Dev-0714 source, license, or regression test: " + file);
}
for (const page of ["police.astro", "revenue.astro", "government-employees.astro", "tools.astro"]) {
  const source = readFileSync(path.resolve("src", "pages", "mr", page), "utf8");
  if (!source.includes("/mr/font-converter")) fail("Font converter link is missing from " + page + ".");
}
const marathiDirectory = readFileSync(path.resolve("src", "pages", "mr", "tools.astro"), "utf8");
for (const keyword of ["police takrar arj in marathi", "jamin mojni calculator marathi", "satbara hissa calculator", "marathi typing online", "rti application marathi format"]) {
  if (!marathiDirectory.includes(keyword)) fail(`Missing priority Marathi search keyword: ${keyword}`);
}
for (const locale of ["hi", "en"]) {
  const directorySource = readFileSync(path.resolve("src", "pages", locale, "tools.astro"), "utf8");
  if (!directorySource.includes("romanMarathiAliases")) fail(`Roman Marathi search aliases are missing from /${locale}/tools.`);
}


const seenTitles = new Map();
const seenDescriptions = new Map();
const seenH1 = new Map();
const brokenInternalLinks = [];
for (const { file, url, noindex } of localizedHtml) {
  const html = readFileSync(file, "utf8");
  const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim();
  const description = html.match(/<meta name="description" content="([^"]*)"/i)?.[1]?.trim();
  const h1Count = (html.match(/<h1(?:\s|>)/gi) || []).length;
  const h1Text = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]?.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const ogTitle = html.match(/<meta property="og:title" content="([^"]*)"/i)?.[1];
  const ogDescription = html.match(/<meta property="og:description" content="([^"]*)"/i)?.[1];
  const ogUrl = html.match(/<meta property="og:url" content="([^"]*)"/i)?.[1];
  const twitterCard = html.match(/<meta name="twitter:card" content="([^"]*)"/i)?.[1];
  if (!title || !description || !h1Text || h1Count !== 1) fail("Each page must have a title, description, and exactly one H1 in " + path.relative(dist, file) + ".");
  if (!ogTitle || !ogDescription || ogUrl !== url || !twitterCard) fail("Open Graph/Twitter metadata is incomplete or mismatched in " + path.relative(dist, file) + ".");
  if (seenTitles.has(title)) fail("Duplicate page title: " + title + " in " + seenTitles.get(title) + " and " + path.relative(dist, file) + ".");
  if (seenDescriptions.has(description)) fail("Duplicate meta description in " + seenDescriptions.get(description) + " and " + path.relative(dist, file) + ".");
  if (seenH1.has(h1Text)) fail("Duplicate H1: " + h1Text + " in " + seenH1.get(h1Text) + " and " + path.relative(dist, file) + ".");
  seenTitles.set(title, path.relative(dist, file));
  seenDescriptions.set(description, path.relative(dist, file));
  seenH1.set(h1Text, path.relative(dist, file));

  for (const match of html.matchAll(/\bhref="([^"]+)"/gi)) {
    const href = match[1];
    if (!href.startsWith("/") || href.startsWith("//")) continue;
    const pathname = decodeURIComponent(href.split(/[?#]/, 1)[0]);
    if (!pathname || pathname === "/") continue;
    const target = pathname.endsWith("/")
      ? path.join(dist, pathname.replace(/^\/+/, ""), "index.html")
      : path.extname(pathname)
        ? path.join(dist, pathname.replace(/^\/+/, ""))
        : path.join(dist, `${pathname.replace(/^\/+/, "")}.html`);
    if (!existsSync(target)) brokenInternalLinks.push({ source: path.relative(dist, file), href, target: path.relative(dist, target) });
  }
}
if (brokenInternalLinks.length) {
  const examples = brokenInternalLinks.slice(0, 12).map((item) => item.source + " -> " + item.href).join("; ");
  fail("Broken internal links: " + brokenInternalLinks.length + ". Examples: " + examples);
}

console.log(`Build verification passed: ${localizedHtml.length} localized pages, ${noindexUrls.length} noindex pages excluded, ${locs.length} sitemap URLs, canonical/hreflang/robots and Google verification checks passed.`);
