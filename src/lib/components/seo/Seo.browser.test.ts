import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import Seo from './Seo.svelte';
import { shareImages } from '#lib/content/seo.ts';
import { contact, site } from '#lib/content/site.ts';

const page = { title: 'A page · Someone', description: 'What the page is.', path: '/a-page' };

const tag = (selector: string) => document.head.querySelector(selector);
const content = (selector: string) => tag(selector)?.getAttribute('content');
const blocks = () => [...document.head.querySelectorAll('script[type="application/ld+json"]')];

describe('Seo', () => {
	it('gives the page its title, description and one address', async () => {
		await render(Seo, page);
		expect(document.title).toBe(page.title);
		expect(content('meta[name="description"]')).toBe(page.description);
		expect(tag('link[rel="canonical"]')?.getAttribute('href')).toBe(`${site.url}${page.path}`);
		expect(tag('meta[name="robots"]')).toBeNull();
	});

	it('gives a shared link its title, description and the landing page’s card', async () => {
		await render(Seo, page);
		expect(content('meta[property="og:site_name"]')).toBe(site.name);
		expect(content('meta[property="og:type"]')).toBe('website');
		expect(content('meta[property="og:url"]')).toBe(`${site.url}${page.path}`);
		expect(content('meta[property="og:title"]')).toBe(page.title);
		expect(content('meta[property="og:description"]')).toBe(page.description);
		expect(content('meta[property="og:image"]')).toBe(`${site.url}${shareImages.home.src}`);
		expect(content('meta[property="og:image:width"]')).toBe(String(shareImages.home.width));
		expect(content('meta[property="og:image:height"]')).toBe(String(shareImages.home.height));
		expect(content('meta[property="og:image:alt"]')).toBe(shareImages.home.alt);
		expect(content('meta[name="twitter:card"]')).toBe('summary_large_image');
		expect(content('meta[name="twitter:site"]')).toBe(contact.xHandle);
		expect(content('meta[name="twitter:image:alt"]')).toBe(shareImages.home.alt);
	});

	it('shows the page’s own card when it has one', async () => {
		await render(Seo, { ...page, image: shareImages.contact });
		expect(content('meta[property="og:image"]')).toBe(`${site.url}${shareImages.contact.src}`);
		expect(content('meta[property="og:image:alt"]')).toBe(shareImages.contact.alt);
	});

	it('keeps a page still on its way out of search, with no canonical address', async () => {
		await render(Seo, { ...page, noindex: true });
		expect(content('meta[name="robots"]')).toBe('noindex');
		expect(tag('link[rel="canonical"]')).toBeNull();
	});

	it('adds the page’s structured data once, and none when it has none', async () => {
		const schema = { '@context': 'https://schema.org', '@type': 'WebPage', name: 'A <page>' };
		const screen = await render(Seo, { ...page, schema });
		expect(blocks()).toHaveLength(1);
		expect(JSON.parse(blocks()[0]?.textContent ?? '')).toEqual(schema);
		await screen.unmount();
		await render(Seo, page);
		expect(blocks()).toHaveLength(0);
	});
});
