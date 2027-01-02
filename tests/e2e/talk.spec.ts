import { talk } from '../../src/lib/content/talk.ts';
import { expect, gotoSettled, test } from './fixtures.ts';

test.describe('booking aside', () => {
	test('follows services, plays in, and asks the nav for amaranth glass', async ({ page }) => {
		await gotoSettled(page);
		const order = await page.evaluate(() => [...document.querySelectorAll('main > section, main > aside')].map((el) => el.id));
		expect(order.indexOf('talk')).toBe(order.indexOf('services') + 1);

		const aside = page.locator('aside.talk');
		await expect(aside).toHaveAttribute('data-armed', 'true');
		await aside.scrollIntoViewIfNeeded();
		await expect(aside).toHaveAttribute('data-revealed', 'true');
		await expect(page.getByRole('heading', { level: 2, name: 'Want to talk more about my services?' })).toBeVisible();

		// With the aside under the nav, the glass takes its tint.
		await page.evaluate(() => {
			const el = document.querySelector('aside.talk') as HTMLElement;
			window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 20, behavior: 'instant' });
		});
		const header = page.locator('header.site-nav');
		await expect(header).not.toHaveAttribute('data-scrolling');
		await expect(header).toHaveAttribute('data-surface', 'amaranth');
	});

	test(`"${talk.action.label}" goes to the contact page`, async ({ page }) => {
		await gotoSettled(page);
		await page.locator('aside.talk').scrollIntoViewIfNeeded();
		await page.getByRole('link', { name: talk.action.label }).click();
		await expect(page).toHaveURL(/\/contact$/);
	});
});

test('everything you can click shows the pointer', async ({ page }) => {
	await gotoSettled(page);
	// Open the services lightbox too, so its controls are checked.
	await page.locator('#service-card-1').scrollIntoViewIfNeeded();
	await page.locator('#service-card-1').click();
	await expect(page.locator('#service-dialog')).toBeVisible();
	const arrows = await page.evaluate(() =>
		[...document.querySelectorAll<HTMLElement>('a[href], button, [role="button"], summary')]
			.filter((el) => el.getClientRects().length > 0 && !(el as HTMLButtonElement).disabled)
			.filter((el) => getComputedStyle(el).cursor !== 'pointer')
			.map((el) => el.outerHTML.slice(0, 100))
	);
	expect(arrows).toEqual([]);
});
