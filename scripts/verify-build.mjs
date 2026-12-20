import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const dist = path.resolve("dist");
const siteUrl = (process.env.PUBLIC_SITE_URL || "https://marathidesk.pages.dev").replace(/\/$/, "");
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

const htmlFileForUrlPath = (pathname) => {
  const clean = pathname.replace(/^\/+/, "");
  const localeHome = clean.match(/^(mr|hi|en)\/$/);
  if (localeHome) return path.join(dist, localeHome[1] + ".html");
  return clean.endsWith("/") ? path.join(dist, clean, "index.html") : path.join(dist, clean + ".html");
};

const expectedUrls = [];
const localizedHtml = [];
for (const locale of ["mr", "hi", "en"]) {
  const localeHomeFile = path.join(dist, `${locale}.html`);
  if (!existsSync(localeHomeFile)) fail(`Missing locale homepage output: ${localeHomeFile}`);
  const localeHomeHtml = readFileSync(localeHomeFile, "utf8");
  const localeHomeRobots = localeHomeHtml.match(/<meta name="robots" content="([^"]+)"/i)?.[1] || "";
  const localeHomeNoindex = /noindex/i.test(localeHomeRobots);
  const localeHomeUrl = `${siteUrl}/${locale}/`;
  if (!localeHomeNoindex) expectedUrls.push(localeHomeUrl);
  localizedHtml.push({ file: localeHomeFile, url: localeHomeUrl, noindex: localeHomeNoindex });

  const localeDir = path.join(dist, locale);
  if (!existsSync(localeDir)) fail(`Missing locale output: ${locale}`);
  for (const file of collectHtml(localeDir)) {
    const relative = path.relative(dist, file).split(path.sep).join("/");
    const withoutExtension = relative.replace(/\.html$/, "");
    const localeHome = withoutExtension.match(/^(mr|hi|en)$/);
    const urlPath = localeHome
      ? `/${localeHome[1]}/`
      : withoutExtension.endsWith("/index")
        ? `/${withoutExtension.slice(0, -6)}/`
        : `/${withoutExtension}`;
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
if (!xml.includes("<urlset") || locs.length === 0) fail("Sitemap is empty or malformed.");
if (new Set(locs).size !== locs.length) fail("Sitemap contains duplicate URL entries.");
if (locs.some((url) => !url.startsWith(siteUrl + "/"))) fail("Sitemap contains a URL outside the production hostname.");
const noindexUrls = localizedHtml.filter((page) => page.noindex).map((page) => page.url);
if (locs.some((url) => noindexUrls.includes(url))) fail("Sitemap contains a page marked noindex.");

const expectedSet = new Set(expectedUrls);
const actualSet = new Set(locs);
const missing = expectedUrls.filter((url) => !actualSet.has(url));
const unexpected = locs.filter((url) => !expectedSet.has(url));
if (missing.length || unexpected.length) {
  fail(`Sitemap does not match generated pages. Missing: ${missing.length}; unexpected: ${unexpected.length}. Unexpected URLs: ${unexpected.slice(0, 10).join(", ")}.`);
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
    const alternateFile = htmlFileForUrlPath(alternateUrl.pathname);
    if (!existsSync(alternateFile)) fail(`Hreflang points to a missing localized route: ${alternateUrl.pathname}.`);
  }}

const robots = readFileSync(robotsPath, "utf8");
if (!robots.includes("User-agent: *") || !robots.includes("Allow: /")) fail("robots.txt does not allow crawling.");
if (!robots.includes(`Sitemap: ${siteUrl}/sitemap.xml`)) fail("robots.txt does not point to the production sitemap.");
if (/Disallow:\s*\//i.test(robots)) fail("robots.txt blocks the entire site.");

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
    const target = path.extname(pathname) ? path.join(dist, pathname.replace(/^\/+/, "")) : htmlFileForUrlPath(pathname);
    if (!existsSync(target)) brokenInternalLinks.push({ source: path.relative(dist, file), href, target: path.relative(dist, target) });
  }
}
if (brokenInternalLinks.length) {
  const examples = brokenInternalLinks.slice(0, 12).map((item) => item.source + " -> " + item.href).join("; ");
  fail("Broken internal links: " + brokenInternalLinks.length + ". Examples: " + examples);
}

console.log(`Build verification passed: ${localizedHtml.length} localized pages, ${noindexUrls.length} noindex pages excluded, ${locs.length} sitemap URLs, canonical/hreflang/robots and Google verification checks passed.`);
