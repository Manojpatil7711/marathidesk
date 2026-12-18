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
The production site currently uses https://marathidesk.pages.dev as its canonical origin by default. When a custom domain is purchased and connected, set PUBLIC_SITE_URL to that final HTTPS origin in the Cloudflare Pages build environment; the environment variable overrides the default. Preview deployments should use separate settings and must not be submitted for indexing.

## Short URL rules
- /mr/typing
- /hi/typing
- /en/typing

## Privacy
The typing editor does not send text to a server and does not save it automatically. Export and backup features must be explicit.
