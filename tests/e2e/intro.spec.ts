import { expect, gotoSettled, test } from './fixtures.ts';

test.describe('landing intro', () => {
	test('plays through the storyboard and settles in under nine seconds', async ({ page }) => {
		await page.goto('/');
		const html = page.locator('html');
		const curtain = page.getByTestId('intro-curtain');

		// F1: the greeting, on a curtain over the hero.
		await expect(curtain).toBeVisible();
		await expect(curtain).toContainText('Hi, I am Emmanuel Olubiyi');
		await expect(html).not.toHaveAttribute('data-intro', 'seen');

		// The curtain lifts; the intro ends by itself.
		await expect(curtain).toBeHidden({ timeout: 5000 });
		await expect(html).toHaveAttribute('data-intro', 'seen', { timeout: 10_000 });

		await expect(page.getByRole('heading', { level: 1 })).toContainText('Backend Engineer');
		await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
		await expect(page.getByRole('button', { name: /Watch who I am/ })).toBeVisible();
	});

	test('the title rolls from Software Engineer to Systems Engineer to Solution Architect to Backend Engineer', async ({ page }) => {
		await page.goto('/');
		const faces = await page.locator('.die').evaluateAll((dice) =>
			dice.map((die) => [...die.querySelectorAll('.face')].map((face) => face.textContent?.trim()))
		);
		expect(faces).toEqual([
			['Software', 'Systems', 'Solution', 'Backend'],
			['Engineer', 'Engineer', 'Architect', 'Engineer']
		]);
	});

	test('a key press skips straight to the end', async ({ page }) => {
		await page.goto('/');
		await page.waitForTimeout(300);
		await page.keyboard.press('Tab');
		await expect(page.locator('html')).toHaveAttribute('data-intro', 'seen');
		await expect(page.getByTestId('intro-curtain')).toBeHidden();
	});

	test('plays once per visit, not on every reload', async ({ page }) => {
		await page.goto('/');
		await page.mouse.wheel(0, 10);
		await expect(page.locator('html')).toHaveAttribute('data-intro', 'seen');

		await page.reload();
		// Set by the inline boot script before first paint, so the intro never flashes.
		expect(await page.evaluate(() => document.documentElement.dataset.intro)).toBe('seen');
		await expect(page.getByTestId('intro-curtain')).toBeHidden();
	});

	test('reduced motion shows the final layout at once', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.goto('/');
		await expect(page.locator('html')).toHaveAttribute('data-intro', 'seen');
		await expect(page.getByTestId('intro-curtain')).toBeHidden();
		const transform = await page.getByRole('heading', { level: 1 }).evaluate((el) => getComputedStyle(el).transform);
		expect(transform).toBe('none');
	});

	test('the settled hero is the same however you arrive', async ({ page }) => {
		await gotoSettled(page);
		const settled = await page.getByRole('heading', { level: 1 }).boundingBox();

		await page.context().clearCookies();
		const fresh = await page.context().newPage();
		await fresh.goto('/');
		await expect(fresh.locator('html')).toHaveAttribute('data-intro', 'seen', { timeout: 11_000 });
		await fresh.waitForTimeout(300);
		const played = await fresh.getByRole('heading', { level: 1 }).boundingBox();
		expect(played?.x).toBeCloseTo(settled?.x ?? NaN, 0);
		expect(played?.y).toBeCloseTo(settled?.y ?? NaN, 0);
		await fresh.close();
	});
});
