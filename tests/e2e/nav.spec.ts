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
});
