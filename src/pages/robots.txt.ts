import type { APIRoute } from "astro";
const siteUrl=(import.meta.env.PUBLIC_SITE_URL||"https://marathidesk.pages.dev").replace(/\/$/,"");
export const GET:APIRoute=()=>{const body=siteUrl?"User-agent: *\nAllow: /\n\nSitemap: "+siteUrl+"/sitemap.xml\n":"User-agent: *\nDisallow: /\n";return new Response(body,{headers:{"Content-Type":"text/plain; charset=utf-8"}});};
