import { expect, gotoSettled, test } from './fixtures.ts';

test.describe('problem section', () => {
	test('plays in when scrolled to, and the nav glass turns taupe over it', async ({ page }) => {
		await gotoSettled(page);
		const section = page.locator('section.problems');
		await expect(section).toHaveAttribute('data-armed', 'true');
		await expect(section).not.toHaveAttribute('data-revealed');

		await section.scrollIntoViewIfNeeded();
		await expect(section).toHaveAttribute('data-revealed', 'true');
		await expect(page.getByRole('heading', { level: 2, name: /racing into AI/ })).toBeVisible();

		const header = page.locator('header.site-nav');
		await expect(header).not.toHaveAttribute('data-scrolling');
		await expect(header).toHaveAttribute('data-surface', 'muted');
	});

	test('shows all ten problems and opens any of them', async ({ page, isMobile }) => {
		await gotoSettled(page);
		await page.locator('section.problems').scrollIntoViewIfNeeded();
		const rows = page.locator('section.problems .row');
		await expect(rows).toHaveCount(10);
		await expect(rows.first()).toHaveAttribute('aria-expanded', 'true');

		const kyc = page.getByRole('button', { name: /KYC and AML that hold up/ });
		await kyc.click();
		await expect(kyc).toHaveAttribute('aria-expanded', 'true');
		await expect(page.locator('#case-4')).toBeVisible();
		await expect(page.locator('#case-4')).toContainText('EFCC');
		await expect(rows.first()).toHaveAttribute('aria-expanded', 'false');

		if (isMobile) {
			// An accordion: a second tap closes it.
			await kyc.click();
			await expect(kyc).toHaveAttribute('aria-expanded', 'false');
			await expect(page.locator('#case-4')).toBeHidden();
		} else {
			// Beside the list, and the keyboard walks through it.
			await kyc.press('ArrowDown');
			await expect(page.locator('#problem-5')).toBeFocused();
			await expect(page.locator('#case-5')).toBeVisible();
		}
	});
});
