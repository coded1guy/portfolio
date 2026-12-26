import { expect, gotoSettled, test } from './fixtures.ts';

test.describe('technical review call to action', () => {
	test('sits between the problem section and services, plays in, and tints the nav cornsilk', async ({ page }) => {
		await gotoSettled(page);
		const order = await page.evaluate(() => [...document.querySelectorAll('main > section')].map((s) => s.id || s.className.split(' ')[0]));
		expect(order.indexOf('review')).toBe(order.indexOf('services') - 1);
		expect(order.indexOf('review')).toBeGreaterThan(order.findIndex((name) => name === 'problems'));

		const section = page.locator('section.review');
		await expect(section).toHaveAttribute('data-armed', 'true');
		await section.scrollIntoViewIfNeeded();
		await expect(section).toHaveAttribute('data-revealed', 'true');
		await expect(page.getByRole('heading', { level: 2, name: 'Need a technical review or a plan for your system?' })).toBeVisible();

		const header = page.locator('header.site-nav');
		await expect(header).not.toHaveAttribute('data-scrolling');
		await expect(header).toHaveAttribute('data-surface', 'cornsilk');
	});

	test('"Contact me now" goes to the contact page', async ({ page }) => {
		await gotoSettled(page);
		await page.locator('section.review').scrollIntoViewIfNeeded();
		await page.getByRole('link', { name: 'Contact me now' }).click();
		await expect(page).toHaveURL(/\/contact$/);
	});
});
