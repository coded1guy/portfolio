import type { Page } from '@playwright/test';
import { expect, gotoSettled, test } from './fixtures.ts';
import { contactPage } from '../../src/lib/content/contact.ts';
import { navLinks, site } from '../../src/lib/content/site.ts';

test.describe('pages', () => {
	test('the landing page has its title, description and canonical link', async ({ page }) => {
		await gotoSettled(page);
		await expect(page).toHaveTitle(site.title);
		await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', site.description);
		await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${site.url}/`);
	});

	test('ships a strict Content Security Policy', async ({ page }) => {
		await page.goto('/');
		const csp = await page.locator('meta[http-equiv="content-security-policy"]').getAttribute('content');
		expect(csp).toContain("default-src 'self'");
		expect(csp).toContain("object-src 'none'");
		expect(csp).not.toMatch(/script-src[^;]*'unsafe-inline'/);
	});

	const openNav = async (page: Page, isMobile: boolean) => {
		if (isMobile) await page.getByRole('button', { name: 'Open menu' }).click();
	};
	/** The nav's own link, not the footer's copy of it. */
	const navLink = (page: Page, isMobile: boolean, name: string) =>
		page.getByRole('navigation', { name: isMobile ? 'Menu' : 'Main' }).getByRole('link', { name, exact: true });

	/** A designed page's own headline; the placeholders show the page's name. */
	const headings: Record<string, string> = { '/contact': contactPage.headline };

	for (const link of navLinks.filter((l) => l.href !== '/')) {
		test(`${link.label} is reachable from the nav`, async ({ page, isMobile }) => {
			await gotoSettled(page);
			await openNav(page, isMobile);
			await navLink(page, isMobile, link.label).click();
			await expect(page).toHaveURL(link.href);
			await expect(page.getByRole('heading', { level: 1 })).toContainText(headings[link.href] ?? link.label);
		});
	}

	test('Home leads back to the landing page and is marked as current there', async ({ page, isMobile }) => {
		await gotoSettled(page, '/work');
		await openNav(page, isMobile);
		await navLink(page, isMobile, 'Home').click();
		await expect(page).toHaveURL('/');
		await openNav(page, isMobile);
		await expect(navLink(page, isMobile, 'Home')).toHaveAttribute('aria-current', 'page');
	});

	test('the menu locks the page and closes with Escape', async ({ page, isMobile }) => {
		test.skip(!isMobile, 'the menu is for small screens');
		await gotoSettled(page);
		await openNav(page, isMobile);
		expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe('hidden');
		await page.keyboard.press('Escape');
		await expect(page.getByRole('navigation', { name: 'Menu' })).toBeHidden();
	});

	test('an unknown page gets the 404', async ({ page, problems }) => {
		const response = await page.goto('/no-such-page');
		expect(response?.status()).toBe(404);
		// The browser logs the 404 status itself; that one is expected.
		const expected = problems.findIndex((p) => p.includes('status of 404'));
		if (expected >= 0) problems.splice(expected, 1);
		await expect(page.getByRole('heading', { level: 1 })).toContainText('404');
		await page.getByRole('link', { name: 'Back to the start' }).click();
		await expect(page).toHaveURL('/');
	});
});
