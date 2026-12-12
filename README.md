# MarathiDesk

MarathiDesk is a Marathi-first, multilingual citizen utility and document platform.

## Stack
- Astro static site generation
- Cloudflare Pages-compatible output (dist)
- Marathi, Hindi and English routes
- Browser-only typing editor in the first release

## Development
- Node.js 22.12 or newer
- npm install
- npm run dev
- npm run build

## Cloudflare Pages
- Project: marathidesk.pages.dev
- Connected GitHub repository: Manojpatil7711/marathidesk (main)
- Framework preset: Astro
- Build command: npm run build
- Build output directory: dist

## Domain and indexing
Do not set a production URL until the final domain is purchased and connected. Set the build environment variable PUBLIC_SITE_URL to the final HTTPS origin only after domain launch. Without this variable, canonical URLs are omitted and robots.txt blocks indexing. This prevents preview deployments from being indexed.

## Short URL rules
- /mr/typing
- /hi/typing
- /en/typing

## Privacy
The typing editor does not send text to a server and does not save it automatically. Export and backup features must be explicit.
