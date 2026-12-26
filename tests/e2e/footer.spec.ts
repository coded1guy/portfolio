import { navLinks } from '../../src/lib/content/site.ts';
import { expect, gotoSettled, test } from './fixtures.ts';

test.describe('footer', () => {
	test('closes every page', async ({ page }) => {
		for (const path of navLinks.map((l) => l.href)) {
			await gotoSettled(page, path);
			const footer = page.getByRole('contentinfo');
			await expect(footer).toHaveCount(1);
			await expect(footer.getByRole('navigation', { name: 'Footer' })).toBeAttached();
			// Nothing after it: its bottom is the bottom of the page.
			const gap = await page.evaluate(() => document.documentElement.scrollHeight - ((document.querySelector('footer.site-footer') as HTMLElement).getBoundingClientRect().bottom + scrollY));
			expect(Math.abs(gap), path).toBeLessThanOrEqual(1);
		}
	});

	test('takes you to a landing section, from home or from another page', async ({ page }) => {
		await gotoSettled(page, '/about');
		await page.getByRole('contentinfo').getByRole('link', { name: 'Services' }).click();
		await expect(page).toHaveURL(/\/#services$/);
		await expect.poll(() => page.evaluate(() => Math.round((document.querySelector('#services') as HTMLElement).getBoundingClientRect().top))).toBeLessThan(5);

		await page.getByRole('contentinfo').getByRole('link', { name: 'Problems' }).click();
		await expect(page).toHaveURL(/\/#problems$/);
		await expect.poll(() => page.evaluate(() => Math.abs(Math.round((document.querySelector('#problems') as HTMLElement).getBoundingClientRect().top)))).toBeLessThan(5);
	});

	test('Back to top scrolls up and hands focus to the top of the page', async ({ page }) => {
		await gotoSettled(page);
		await page.getByRole('contentinfo').scrollIntoViewIfNeeded();
		await page.getByRole('link', { name: 'Back to top' }).click();
		await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
		await expect(page.getByRole('link', { name: 'Emmanuel Olubiyi, home' }).first()).toBeFocused();
		await expect(page).toHaveURL(/\/$/);
	});

	test('shows no resume button anywhere until the PDF is added', async ({ page }) => {
		await gotoSettled(page);
		await expect(page.locator('a[download]')).toHaveCount(0);
	});
});
