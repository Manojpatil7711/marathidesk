import type { APIRoute } from "astro";
const siteUrl=import.meta.env.PUBLIC_SITE_URL?.replace(/\/$/,"");
const paths=["/mr/","/hi/","/en/","/mr/typing","/hi/typing","/en/typing"];
export const GET:APIRoute=()=>{const body=siteUrl?'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.map(path=>'<url><loc>'+siteUrl+path+'</loc></url>').join("")+'</urlset>':'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>';return new Response(body,{headers:{"Content-Type":"application/xml; charset=utf-8"}});};
