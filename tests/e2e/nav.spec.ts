import { expect, gotoSettled, test } from './fixtures.ts';

test.describe('nav on scroll', () => {
	// The landing page scrolls on phones (the photo sits below the copy).
	test.use({ viewport: { width: 390, height: 844 } });

	test('slides away while scrolling, then returns on glass', async ({ page }) => {
		await gotoSettled(page);
		const header = page.locator('header.site-nav');
		await expect(header).not.toHaveAttribute('data-glass');

		// Scroll in small steps inside the page, so timing doesn't depend on round trips,
		// and sample the nav right after the last step.
		const during = await page.evaluate(async () => {
			const nav = document.querySelector('header.site-nav') as HTMLElement;
			for (let i = 0; i < 3; i++) {
				window.scrollBy(0, 40);
				await new Promise((resolve) => setTimeout(resolve, 60));
			}
			return { scrolling: nav.dataset.scrolling, top: nav.getBoundingClientRect().top };
		});
		expect(during.scrolling).toBe('true');
		expect(during.top).toBeLessThan(0);

		await expect(header).not.toHaveAttribute('data-scrolling');
		await expect(header).toHaveAttribute('data-glass', 'true');
		await expect.poll(async () => (await header.boundingBox())?.y).toBe(0);
		expect(await header.evaluate((el) => getComputedStyle(el).backdropFilter)).toContain('blur');

		await page.evaluate(() => window.scrollTo(0, 0));
		await expect(header).not.toHaveAttribute('data-glass');
	});

	test('steps aside after 5 seconds of quiet, and returns on a tap', async ({ page }) => {
		await gotoSettled(page);
		const header = page.locator('header.site-nav');
		await page.evaluate(() => window.scrollBy(0, 120));
		await expect(header).toHaveAttribute('data-glass', 'true');
		await expect(header).not.toHaveAttribute('data-scrolling');

		// Not before about 5 seconds...
		await page.waitForTimeout(3500);
		await expect(header).not.toHaveAttribute('data-idle');
		// ...then it goes, and moves off screen.
		await expect(header).toHaveAttribute('data-idle', 'true', { timeout: 4000 });
		await expect.poll(async () => (await header.boundingBox())?.y ?? 0).toBeLessThan(-40);

		await page.evaluate(() => window.dispatchEvent(new PointerEvent('pointerdown')));
		await expect(header).not.toHaveAttribute('data-idle');
		await expect.poll(async () => (await header.boundingBox())?.y).toBe(0);
	});
});
