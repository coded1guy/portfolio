import { channels, contactPage } from '../../src/lib/content/contact.ts';
import { contact, site } from '../../src/lib/content/site.ts';
import { expect, gotoSettled, test } from './fixtures.ts';

test.describe('contact page', () => {
	test('has its title, description and canonical link', async ({ page }) => {
		await gotoSettled(page, '/contact');
		await expect(page).toHaveTitle(`${contactPage.title} · ${site.name}`);
		await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', contactPage.description);
		await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${site.url}/contact`);
	});

	test('the nav marks Contact as the current page', async ({ page, isMobile }) => {
		await gotoSettled(page, '/contact');
		if (isMobile) await page.getByRole('button', { name: 'Open menu' }).click();
		const nav = page.getByRole('navigation', { name: isMobile ? 'Menu' : 'Main' });
		await expect(nav.getByRole('link', { name: 'Contact', exact: true })).toHaveAttribute('aria-current', 'page');
	});

	test('offers WhatsApp, email and X, with the message ready on WhatsApp and email', async ({ page }) => {
		await gotoSettled(page, '/contact');
		const links = page.getByRole('list', { name: contactPage.channelsLabel }).getByRole('link');
		await expect(links).toHaveCount(channels.length);
		for (const [i, channel] of channels.entries()) await expect(links.nth(i)).toHaveAttribute('href', channel.href);
		await expect(links.nth(0)).toHaveAttribute('href', new RegExp(`^https://wa\\.me/${contact.whatsapp}\\?text=Hi%20Emmanuel`));
		await expect(links.nth(1)).toHaveAttribute('href', new RegExp(`^mailto:${contact.email.replaceAll('.', '\\.')}\\?subject=`));
		await expect(links.nth(2)).toHaveAttribute('href', contact.x);
	});

	test('asks the nav for amaranth glass', async ({ page }) => {
		await gotoSettled(page, '/contact');
		await page.evaluate(() => window.scrollTo({ top: 120, behavior: 'instant' }));
		const header = page.locator('header.site-nav');
		await expect(header).not.toHaveAttribute('data-scrolling');
		await expect(header).toHaveAttribute('data-surface', 'amaranth');
	});
});
