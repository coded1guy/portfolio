import type { Page } from '@playwright/test';
import { expect, gotoSettled, test } from './fixtures.ts';

/** Where the first row's names have drifted to, in pixels. */
const drift = (page: Page) =>
	page.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector('#skills .track') as HTMLElement).transform).m41);

test.describe('skills', () => {
	test('follows experience, plays in, and asks the nav for cornsilk glass', async ({ page }) => {
		await gotoSettled(page);
		const order = await page.evaluate(() => [...document.querySelectorAll('main > section, main > aside')].map((el) => el.id));
		expect(order.indexOf('skills')).toBe(order.indexOf('experience') + 1);

		const section = page.locator('section#skills');
		await expect(section).toHaveAttribute('data-armed', 'true');
		await section.scrollIntoViewIfNeeded();
		await expect(section).toHaveAttribute('data-revealed', 'true');
		await expect(page.getByRole('heading', { level: 2, name: 'Backend first. The whole product when you need it.' })).toBeVisible();

		await page.evaluate(() => {
			const el = document.querySelector('#skills') as HTMLElement;
			window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 20, behavior: 'instant' });
		});
		const header = page.locator('header.site-nav');
		await expect(header).not.toHaveAttribute('data-scrolling');
		await expect(header).toHaveAttribute('data-surface', 'cornsilk');
	});

	test('the names drift on screen, and the pause button stops and restarts them', async ({ page }) => {
		await gotoSettled(page);
		await page.locator('section#skills').scrollIntoViewIfNeeded();
		await expect(page.locator('section#skills')).toHaveAttribute('data-moving', 'true');
		const start = await drift(page);
		await expect.poll(() => drift(page)).toBeLessThan(start - 2);

		await page.getByRole('button', { name: 'Pause the moving names' }).click();
		await expect(page.getByRole('button', { name: 'Play the moving names' })).toHaveAttribute('aria-pressed', 'true');
		const stopped = await drift(page);
		await page.waitForTimeout(400);
		expect(await drift(page)).toBe(stopped);

		await page.getByRole('button', { name: 'Play the moving names' }).click();
		await expect.poll(() => drift(page)).toBeLessThan(stopped - 2);
	});

	test.describe('with reduced motion', () => {
		test.use({ reducedMotion: 'reduce' });

		test('the names stand still and wrap, with no copies and no pause button', async ({ page }) => {
			await gotoSettled(page);
			await page.locator('section#skills').scrollIntoViewIfNeeded();
			const state = await page.evaluate(() => {
				const section = document.querySelector('#skills') as HTMLElement;
				const track = section.querySelector('.track') as HTMLElement;
				const right = Math.max(...[...section.querySelectorAll<HTMLElement>('.words:not(.copy) li')].map((li) => li.getBoundingClientRect().right));
				return { animation: getComputedStyle(track).animationName, copies: [...section.querySelectorAll('.copy')].filter((el) => el.getClientRects().length > 0).length, right };
			});
			expect(state.animation).toBe('none');
			expect(state.copies).toBe(0);
			expect(state.right).toBeLessThanOrEqual(page.viewportSize()!.width);
			await expect(page.getByRole('button', { name: 'Pause the moving names' })).toBeHidden();
		});
	});
});
