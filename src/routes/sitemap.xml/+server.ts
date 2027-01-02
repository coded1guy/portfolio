import { indexed, site } from '#lib/content/site.ts';

// Written to build/sitemap.xml at build time, like every page.
export const prerender = true;

/** The pages search engines should list (robots.txt points here). No dates: search engines only trust ones that are kept exact. */
export function GET() {
	const urls = indexed.map((path) => `\t<url><loc>${site.url}${path}</loc></url>`).join('\n');
	const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
	return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
}
