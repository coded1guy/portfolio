import type { Page } from '@playwright/test';
import { expect, gotoSettled, test } from './fixtures.ts';
import { contactPage } from '../../src/lib/content/contact.ts';
import { shareImages } from '../../src/lib/content/seo.ts';
import { contact, indexed, pageTitle, placeholders, site } from '../../src/lib/content/site.ts';
import { talk } from '../../src/lib/content/talk.ts';

type Node = { '@type'?: string; '@graph'?: Node[]; [key: string]: unknown };

/** What each page listed in search tells search engines and link previews. */
const pages = [
	{ path: '/', title: site.title, description: site.description, image: shareImages.home, type: 'ProfilePage' },
	{ path: '/contact', title: pageTitle(contactPage.title), description: contactPage.description, image: shareImages.contact, type: 'ContactPage' }
];

/** The page's structured data, as search engines read it. */
async function structuredData(page: Page): Promise<Node[]> {
	const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
	return blocks.map((block) => JSON.parse(block));
}

/** The node of this type, at the top level or in the graph. */
const node = (data: Node[], type: string) => data.flatMap((d) => d['@graph'] ?? [d]).find((n) => n['@type'] === type);

async function expectTags(page: Page, { path, title, description, image }: (typeof pages)[number]) {
	await expect(page).toHaveTitle(title);
	await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', description);
	await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${site.url}${path}`);
	await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
	await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', `${site.url}${path}`);
	await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', title);
	await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', `${site.url}${image.src}`);
	await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
}

// What search engines read is the same on every screen, so this runs on desktop only (see playwright.config.ts).
test.describe('search and sharing', () => {
	test('the pages to list in search are home and every designed page', () => {
		expect(pages.map((p) => p.path)).toEqual(indexed);
	});

	for (const p of pages) {
		test(`${p.path} has its title, description, one address and link-preview card`, async ({ page }) => {
			await gotoSettled(page, p.path);
			await expectTags(page, p);
		});

		test(`${p.path}'s card is a ${p.image.width} × ${p.image.height} picture the site serves`, async ({ page }) => {
			await gotoSettled(page, p.path);
			const size = await page.evaluate(async (src) => {
				const image = new Image();
				image.src = src;
				await image.decode();
				return [image.naturalWidth, image.naturalHeight];
			}, p.image.src);
			expect(size).toEqual([p.image.width, p.image.height]);
		});

		test(`${p.path} says what it is, once, as structured data`, async ({ page }) => {
			await gotoSettled(page, p.path);
			const data = await structuredData(page);
			expect(data).toHaveLength(1);
			expect(node(data, p.type)).toMatchObject({ url: `${site.url}${p.path}` });
		});
	}

	test('the landing page names the person, with their photo and profiles elsewhere', async ({ page, request }) => {
		await gotoSettled(page);
		const person = node(await structuredData(page), 'ProfilePage')?.mainEntity as Node;
		expect(person).toMatchObject({ '@type': 'Person', name: site.name, url: `${site.url}/`, sameAs: [contact.linkedin, contact.github, contact.x] });
		// The photo's address is on the live site; this build serves the same path.
		const photo = await request.get(new URL(person.image as string).pathname);
		expect(photo.status()).toBe(200);
		expect(photo.headers()['content-type']).toBe('image/jpeg');
	});

	test('moving between pages swaps the tags and structured data, never doubling them', async ({ page }) => {
		await gotoSettled(page);
		await page.locator('aside.talk').scrollIntoViewIfNeeded();
		await page.getByRole('link', { name: talk.action.label }).click();
		await expect(page).toHaveURL(/\/contact$/);
		await expectTags(page, pages[1]!);
		await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
		expect(node(await structuredData(page), 'ContactPage')).toBeDefined();
		expect(await structuredData(page)).toHaveLength(1);

		await page.goBack();
		await expect(page).toHaveURL(/\/$/);
		await expectTags(page, pages[0]!);
		expect(node(await structuredData(page), 'ProfilePage')).toBeDefined();
		expect(await structuredData(page)).toHaveLength(1);
	});

	for (const section of placeholders) {
		test(`/${section} stays out of search until it's designed`, async ({ page }) => {
			await gotoSettled(page, `/${section}`);
			await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
			await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
			expect(await structuredData(page)).toHaveLength(0);
		});
	}

	test('an unknown page stays out of search', async ({ page, problems }) => {
		await page.goto('/no-such-page');
		// The browser logs the 404 status itself; that one is expected.
		const expected = problems.findIndex((p) => p.includes('status of 404'));
		if (expected >= 0) problems.splice(expected, 1);
		await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
		await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
	});

	test('the sitemap lists the pages to find, and robots.txt points to it', async ({ request }) => {
		const sitemap = await request.get('/sitemap.xml');
		expect(sitemap.status()).toBe(200);
		expect(sitemap.headers()['content-type']).toContain('xml');
		const listed = [...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);
		expect(listed).toEqual(indexed.map((path) => `${site.url}${path}`));
		expect(await (await request.get('/robots.txt')).text()).toContain(`Sitemap: ${site.url}/sitemap.xml`);
	});

	test('serves the icons browsers, phones and search results ask for', async ({ page, request }) => {
		await gotoSettled(page);
		for (const [rel, href, type] of [
			['icon', '/favicon.ico', 'image/'],
			['icon', '/favicon.svg', 'image/svg+xml'],
			['apple-touch-icon', '/apple-touch-icon.png', 'image/png']
		] as const) {
			// SvelteKit makes icon links absolute once the page runs (a fix for a browser bug); the page as served has the path.
			await expect(page.locator(`link[rel="${rel}"][href$="${href}"]`)).toHaveCount(1);
			const response = await request.get(href);
			expect(response.status(), href).toBe(200);
			expect(response.headers()['content-type'], href).toContain(type);
		}
	});
});
