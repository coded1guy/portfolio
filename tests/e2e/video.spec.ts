import { expect, gotoSettled, test } from './fixtures.ts';

test.describe('watch who I am', () => {
	test.beforeEach(async ({ page }) => gotoSettled(page));

	test('opens the video in a modal and returns focus when closed with Escape', async ({ page }) => {
		const watch = page.getByRole('button', { name: /Watch who I am/ });
		await watch.click();

		const dialog = page.getByRole('dialog', { name: /Who I am/ });
		await expect(dialog).toBeVisible();
		expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);

		await page.keyboard.press('Escape');
		await expect(dialog).toBeHidden();
		await expect(watch).toBeFocused();
	});

	test('closes from the Close button and from the dim area', async ({ page }) => {
		const dialog = page.getByRole('dialog');
		await page.getByRole('button', { name: /Watch who I am/ }).click();
		await page.getByRole('button', { name: 'Close' }).click();
		await expect(dialog).toBeHidden();

		await page.getByRole('button', { name: /Watch who I am/ }).click();
		await expect(dialog).toBeVisible();
		await page.mouse.click(8, 8);
		await expect(dialog).toBeHidden();
	});

	test('never plays by itself', async ({ page }) => {
		await page.getByRole('button', { name: /Watch who I am/ }).click();
		const video = page.locator('dialog video');
		if ((await video.count()) === 0) {
			await expect(page.getByText(/being recorded/)).toBeVisible();
			return;
		}
		expect(await video.evaluate((el: HTMLVideoElement) => [el.autoplay, el.paused, el.preload])).toEqual([false, true, 'none']);
	});

	test('locks the page behind it', async ({ page }) => {
		await page.getByRole('button', { name: /Watch who I am/ }).click();
		expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe('hidden');
	});
});
