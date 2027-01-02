import { expect, gotoSettled, test } from './fixtures.ts';

test.describe('work with me aside', () => {
	test('follows skills, plays in, and asks the nav for sky glass', async ({ page }) => {
		await gotoSettled(page);
		const order = await page.evaluate(() => [...document.querySelectorAll('main > section, main > aside')].map((el) => el.id));
		expect(order.indexOf('work-with-me')).toBe(order.indexOf('skills') + 1);
		expect(order.at(-1)).toBe('work-with-me');

		const aside = page.locator('aside.work');
		await expect(aside).toHaveAttribute('data-armed', 'true');
		await aside.scrollIntoViewIfNeeded();
		await expect(aside).toHaveAttribute('data-revealed', 'true');
		await expect(page.getByRole('heading', { level: 2, name: 'Got a hard problem? Bring it to me.' })).toBeVisible();

		// With the aside under the nav, the glass takes its tint.
		await page.evaluate(() => {
			const el = document.querySelector('aside.work') as HTMLElement;
			window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 20, behavior: 'instant' });
		});
		const header = page.locator('header.site-nav');
		await expect(header).not.toHaveAttribute('data-scrolling');
		await expect(header).toHaveAttribute('data-surface', 'sky');
	});

	test('"Start a conversation" goes to the contact page', async ({ page }) => {
		await gotoSettled(page);
		await page.locator('aside.work').scrollIntoViewIfNeeded();
		await page.getByRole('link', { name: 'Start a conversation' }).click();
		await expect(page).toHaveURL(/\/contact$/);
	});
});
