import { expect, gotoSettled, test } from './fixtures.ts';

const viewports = [
	{ width: 360, height: 740 },
	{ width: 390, height: 844 },
	{ width: 430, height: 932 },
	{ width: 768, height: 1024 },
	{ width: 1024, height: 768 },
	{ width: 1280, height: 720 },
	{ width: 1440, height: 900 },
	{ width: 1920, height: 1080 }
];

test.describe('responsive layout', () => {
	for (const size of viewports) {
		test.describe(`${size.width}×${size.height}`, () => {
			test.use({ viewport: size });

			test('nothing overflows sideways, before, during or after the intro', async ({ page }) => {
				await page.goto('/');
				let elapsed = 0;
				// Greeting, rolling dice, glide.
				for (const at of [800, 4500, 7200]) {
					await page.waitForTimeout(at - elapsed);
					elapsed = at;
					const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
					expect(overflow, `at ${at}ms`).toBeLessThanOrEqual(0);
				}
			});

			test('the longest role fits its column', async ({ page }) => {
				await gotoSettled(page);
				const fits = await page.locator('.die').first().evaluate((die) => {
					const column = die.closest('.\\@container') as HTMLElement;
					const widest = Math.max(...[...die.querySelectorAll<HTMLElement>('.text')].map((t) => t.scrollWidth));
					return { widest, die: die.getBoundingClientRect().width, right: die.getBoundingClientRect().right, column: column.getBoundingClientRect().right };
				});
				expect(fits.widest).toBeLessThanOrEqual(fits.die + 1);
				expect(fits.right).toBeLessThanOrEqual(fits.column + 1);
			});

			test('the bio sits clearly below the title', async ({ page }) => {
				await gotoSettled(page);
				const gap = await page.evaluate(() => {
					const dice = document.querySelector('h1 .dice') as HTMLElement;
					const bio = document.querySelector('[data-hero] .bio') as HTMLElement;
					return bio.getBoundingClientRect().top - dice.getBoundingClientRect().bottom;
				});
				// 28px on phones up to 40px on desktops.
				expect(gap).toBeGreaterThanOrEqual(24);
				expect(gap).toBeLessThanOrEqual(48);
			});

			test('the navigation is reachable', async ({ page }) => {
				await gotoSettled(page);
				const nav = page.getByRole('navigation', { name: 'Main' });
				await expect(nav.getByRole('link', { name: /home/ })).toBeVisible();
				if (size.width >= 1024) {
					await expect(nav.getByRole('link', { name: 'Work', exact: true })).toBeVisible();
					await expect(page.getByRole('button', { name: 'Open menu' })).toBeHidden();
				} else {
					await page.getByRole('button', { name: 'Open menu' }).click();
					const menu = page.getByRole('navigation', { name: 'Menu' });
					await expect(menu.getByRole('link', { name: 'Work' })).toBeVisible();
					// Full screen on phones, a 500px panel on the right from 640px.
					const panel = page.locator('#site-menu');
					// Once it has slid in.
					await expect.poll(async () => Math.round(((await panel.boundingBox())?.x ?? 0) + ((await panel.boundingBox())?.width ?? 0))).toBe(size.width);
					const box = await panel.boundingBox();
					expect(Math.round(box?.width ?? 0)).toBe(size.width < 640 ? size.width : 500);
					expect(Math.round(box?.height ?? 0)).toBe(size.height);
					await page.getByRole('button', { name: 'Close menu' }).click();
					await expect(menu).toBeHidden();
				}
			});

			if (size.width >= 1024) {
				test('the hero fits the screen, photo and button included', async ({ page }) => {
					await gotoSettled(page);
					const bottom = await page.evaluate(() =>
						Math.max(
							...['[data-hero] figure', '[data-hero] .watch', '[data-hero] .bio'].map(
								(selector) => document.querySelector(selector)?.getBoundingClientRect().bottom ?? Infinity
							)
						)
					);
					expect(bottom).toBeLessThanOrEqual(size.height);
				});

				test('the photo sits left of the copy', async ({ page }) => {
					await gotoSettled(page);
					const photo = await page.locator('[data-hero] figure').boundingBox();
					const title = await page.getByRole('heading', { level: 1 }).boundingBox();
					expect((photo?.x ?? 0) + (photo?.width ?? 0)).toBeLessThan(title?.x ?? 0);
				});
			}
		});
	}
});
