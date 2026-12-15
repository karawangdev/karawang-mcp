import type { APIRoute } from 'astro';
import { SITE_ORIGIN } from '../data/mcpPortal';

export const prerender = true;

export const GET: APIRoute = () => {
  const routes = ['/', '/playground', '/tools', '/docs'];
  const urls = routes
    .map(
      (route) => `  <url>
    <loc>${SITE_ORIGIN}${route}</loc>
    <changefreq>weekly</changefreq>
    <priority>${route === '/' ? '1.0' : '0.8'}</priority>
  </url>`
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
