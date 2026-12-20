import { defineConfig } from "astro/config";
export default defineConfig({ output: "static", site: process.env.PUBLIC_SITE_URL || "https://marathidesk.pages.dev", trailingSlash: "ignore", build: { format: "file" } });
