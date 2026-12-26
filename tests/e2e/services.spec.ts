import { expect, gotoSettled, test } from './fixtures.ts';

test.describe('services section', () => {
	test('plays in when scrolled to, and the nav glass turns sky blue over it', async ({ page }) => {
		await gotoSettled(page);
		const section = page.locator('section.services');
		await expect(section).toHaveAttribute('data-armed', 'true');
		await expect(section).not.toHaveAttribute('data-revealed');

		await section.scrollIntoViewIfNeeded();
		await expect(section).toHaveAttribute('data-revealed', 'true');
		await expect(page.getByRole('heading', { level: 2, name: 'How can I help your fintech?' })).toBeVisible();
		await expect(section.locator('.card')).toHaveCount(6);

		const header = page.locator('header.site-nav');
		await expect(header).not.toHaveAttribute('data-scrolling');
		await expect(header).toHaveAttribute('data-surface', 'sky');
	});

	test('a card opens its service, the pager moves on, and Escape hands focus back', async ({ page, isMobile }) => {
		await gotoSettled(page);
		await page.locator('section.services').scrollIntoViewIfNeeded();
		await page.getByRole('button', { name: 'KYC, AML and data protection' }).click();

		const dialog = page.getByRole('dialog', { name: 'KYC, AML and data protection' });
		await expect(dialog).toBeVisible();
		await expect(dialog).toContainText('Smile ID');
		await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused();

		const panel = dialog.locator('.panel');
		const box = await panel.boundingBox();
		if (isMobile) {
			// A full-height sheet.
			await expect.poll(async () => Math.round(((await panel.boundingBox())?.y ?? 0) + ((await panel.boundingBox())?.height ?? 0))).toBe(page.viewportSize()?.height);
		} else {
			// A centred lightbox with the proof in its own column.
			const proof = await dialog.locator('aside.proof').boundingBox();
			const head = await dialog.locator('.head').boundingBox();
			expect(proof?.x ?? 0).toBeGreaterThan((head?.x ?? 0) + (head?.width ?? 0) - 1);
			expect(box?.height ?? 0).toBeLessThan(page.viewportSize()?.height ?? 0);
		}

		await dialog.getByRole('button', { name: 'Next service' }).click();
		await expect(page.getByRole('dialog', { name: 'Security and monitoring' })).toBeVisible();
		await page.keyboard.press('Escape');
		await expect(page.locator('#service-dialog')).toBeHidden();
		await expect(page.locator('#service-card-5')).toBeFocused();
	});
});
