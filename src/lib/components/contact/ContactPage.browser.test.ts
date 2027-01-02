import { describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import ContactPage from './ContactPage.svelte';
import { channels, contactPage, emailSubject, opener } from '#lib/content/contact.ts';
import { contact } from '#lib/content/site.ts';

const box = (root: Element, selector: string) => (root.querySelector(selector) as HTMLElement).getBoundingClientRect();

describe('ContactPage', () => {
	it('says “Let’s talk.” and lists what to tell me, in order', async () => {
		const screen = await render(ContactPage);
		await expect.element(screen.getByRole('heading', { level: 1, name: contactPage.headline })).toBeVisible();
		const list = screen.getByRole('list', { name: contactPage.prompts.title });
		const items = [...list.element().querySelectorAll('li')].map((li) => li.textContent?.replace(/^\d+/, ''));
		expect(items).toEqual(contactPage.prompts.items);
		await expect.element(screen.getByText(contactPage.callNote)).toBeVisible();
	});

	it('lists the three ways to reach me, in order', async () => {
		const screen = await render(ContactPage);
		const list = screen.getByRole('list', { name: contactPage.channelsLabel });
		expect([...list.element().querySelectorAll('.name')].map((name) => name.textContent)).toEqual(channels.map((c) => c.name));
	});

	it('opens WhatsApp with the message ready to send, in a new tab', async () => {
		const screen = await render(ContactPage);
		const link = screen.getByRole('link', { name: /^WhatsApp/ });
		const url = new URL(link.element().getAttribute('href') ?? '');
		expect(`${url.origin}${url.pathname}`).toBe(`https://wa.me/${contact.whatsapp}`);
		expect(url.searchParams.get('text')).toBe(opener.join('\n'));
		await expect.element(link).toHaveAttribute('target', '_blank');
		await expect.element(link).toHaveAttribute('rel', 'noopener noreferrer');
		expect(link.element().querySelector('.sr-only')?.textContent).toBe(contactPage.newTab);
	});

	it('opens an email to me with a subject and the same lines to fill in', async () => {
		const screen = await render(ContactPage);
		const link = screen.getByRole('link', { name: /^Email/ });
		const [address, query] = (link.element().getAttribute('href') ?? '').split('?');
		expect(address).toBe(`mailto:${contact.email}`);
		const params = new URLSearchParams(query);
		expect(params.get('subject')).toBe(emailSubject);
		expect(params.get('body')).toBe(opener.join('\r\n'));
		// The mail app takes over by itself: no new tab.
		await expect.element(link).not.toHaveAttribute('target');
		expect(link.element().querySelector('.sr-only')).toBeNull();
		await expect.element(screen.getByText(contact.email)).toBeVisible();
	});

	it('opens my X profile in a new tab', async () => {
		const screen = await render(ContactPage);
		const link = screen.getByRole('link', { name: /^X/ });
		await expect.element(link).toHaveAttribute('href', contact.x);
		await expect.element(link).toHaveAttribute('target', '_blank');
		await expect.element(screen.getByText(`${contact.xHandle} · send me a DM`)).toBeVisible();
	});

	it('asks the nav for amaranth glass', async () => {
		const screen = await render(ContactPage);
		expect((screen.container.querySelector('.contact') as HTMLElement).dataset.surface).toBe('amaranth');
	});

	// Last: it changes the viewport.
	it('puts what to tell me beside the headline on desktops, and stacks on phones', async () => {
		await page.viewport(1440, 900);
		const { container } = await render(ContactPage);
		expect(box(container, '.head').right).toBeLessThan(box(container, '.prompts').left);
		expect(box(container, '.note').bottom).toBeLessThanOrEqual(900);
		await page.viewport(390, 844);
		await expect.poll(() => box(container, '.prompts').top).toBeGreaterThan(box(container, '.head').bottom);
	});
});
