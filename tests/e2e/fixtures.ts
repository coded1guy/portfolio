import { test as base, expect, type Page } from '@playwright/test';

/** Fails the test on any console error or warning, page error, or CSP violation. */
export const test = base.extend<{ problems: string[] }>({
	problems: [
		async ({ page }, use) => {
			const problems: string[] = [];
			page.on('console', (message) => {
				if (message.type() === 'error' || message.type() === 'warning') problems.push(`${message.type()}: ${message.text()}`);
			});
			page.on('pageerror', (error) => problems.push(`pageerror: ${error.message}`));
			await use(problems);
			expect(problems, 'console errors, page errors or CSP violations').toEqual([]);
		},
		{ auto: true }
	]
});

export { expect };

/** Opens the landing page with the intro already seen, as on a repeat visit. */
export async function gotoSettled(page: Page, path = '/') {
	await page.addInitScript(() => sessionStorage.setItem('lordemmo:intro-seen', '1'));
	await page.goto(path);
	await expect(page.locator('html')).toHaveAttribute('data-intro', 'seen');
}
