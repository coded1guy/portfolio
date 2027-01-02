import type { Page } from '@playwright/test';
import { stops } from '../../src/lib/content/experience.ts';
import { expect, gotoSettled, test } from './fixtures.ts';

/** The stop with the footnoted reliability number (1-based). */
const noted = stops.findIndex((s) => s.note) + 1;

/** Scrolls the page so the pinned experience section shows stop `n` (1-based). */
async function scrollToStop(page: Page, n: number) {
	await page.evaluate(
		({ n, count }) => {
			const pin = document.querySelector('#experience .pin') as HTMLElement;
			const rect = pin.getBoundingClientRect();
			const run = Math.max(0, rect.height - innerHeight);
			window.scrollTo({ top: rect.top + scrollY + ((n - 1) / (count - 1)) * run, behavior: 'instant' });
		},
		{ n, count: stops.length }
	);
}

const selected = (page: Page) => page.locator('#experience [role="tab"][aria-selected="true"]');

/**
 * Waits for the section's entrance and card swap to finish. A click while the
 * buttons are still sliding in makes Playwright scroll the pinned button into
 * view, which nudges the page back a stop before the click lands.
 */
const settled = (page: Page) =>
	page.waitForFunction(() => (document.querySelector('#experience') as HTMLElement).getAnimations({ subtree: true }).every((a) => a.playState !== 'running'));

test.describe('experience', () => {
	test('follows the booking aside, plays in, and asks the nav for the plain page glass', async ({ page }) => {
		await gotoSettled(page);
		const order = await page.evaluate(() => [...document.querySelectorAll('main > section, main > aside')].map((el) => el.id));
		expect(order.indexOf('experience')).toBe(order.indexOf('talk') + 1);

		const section = page.locator('section#experience');
		await expect(section).toHaveAttribute('data-armed', 'true');
		await section.scrollIntoViewIfNeeded();
		await expect(section).toHaveAttribute('data-revealed', 'true');
		await expect(page.getByRole('heading', { level: 2, name: 'Six years, earliest to latest.' })).toBeVisible();
		await expect(page.getByRole('tab')).toHaveCount(stops.length);

		await scrollToStop(page, 2);
		const header = page.locator('header.site-nav');
		await expect(header).not.toHaveAttribute('data-scrolling');
		await expect(header).toHaveAttribute('data-surface', 'page');
	});

	test('on desktops, scrolling walks the rail and the buttons scroll the page', async ({ page, isMobile }) => {
		test.skip(isMobile, 'pinned on desktops only');
		await gotoSettled(page);
		await scrollToStop(page, 1);
		await expect(selected(page)).toHaveId('stop-1');
		await scrollToStop(page, 5);
		await expect(selected(page)).toHaveId('stop-5');
		await expect(page.getByRole('tabpanel')).toContainText('A safety platform for the police and the public');
		await scrollToStop(page, noted - 1);
		await expect(selected(page)).toHaveId(`stop-${noted - 1}`);
		await settled(page);

		const before = await page.evaluate(() => scrollY);
		await page.getByRole('button', { name: 'Next role' }).click();
		await expect(selected(page)).toHaveId(`stop-${noted}`);
		await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before);
		await expect(page.getByRole('tabpanel')).toContainText('*On our side, provider outages excluded.');
	});

	test('on phones, tapping a stop opens it there and then', async ({ page, isMobile }) => {
		test.skip(!isMobile, 'phones only');
		await gotoSettled(page);
		await page.locator('#stop-4').scrollIntoViewIfNeeded();
		await page.locator('#stop-4').click();
		await expect(selected(page)).toHaveId('stop-4');
		await expect(page.getByRole('tabpanel')).toContainText('Kept the whole office working');
	});
});
