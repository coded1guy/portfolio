import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import type { RenderResult } from 'vitest-browser-svelte';
import { render } from 'vitest-browser-svelte';
import SiteNav from './SiteNav.svelte';
import { navLinks } from '#lib/content/site.ts';

const menuButton = (screen: RenderResult<typeof SiteNav>) => page.elementLocator(screen.container.querySelector('.menu-button') as HTMLElement);

// Links would navigate the test frame away.
const stay = (event: Event) => {
	if (event.target instanceof Element && event.target.closest('a')) event.preventDefault();
};
beforeEach(() => document.addEventListener('click', stay));
afterEach(() => document.removeEventListener('click', stay));

describe('SiteNav', () => {
	it('links home through the logo', async () => {
		const screen = await render(SiteNav, { pathname: '/' });
		await expect.element(screen.getByRole('link', { name: 'Emmanuel Olubiyi, home' })).toHaveAttribute('href', '/');
	});

	it('shows every section inline on wide screens', async () => {
		await page.viewport(1280, 800);
		const screen = await render(SiteNav, { pathname: '/' });
		const nav = screen.getByRole('navigation', { name: 'Main' });
		for (const link of navLinks) {
			await expect.element(nav.getByRole('link', { name: link.label, exact: true }).first()).toBeVisible();
		}
		await expect.element(menuButton(screen)).not.toBeVisible();
	});

	it('marks the current section, including pages inside it', async () => {
		await page.viewport(1280, 800);
		const screen = await render(SiteNav, { pathname: '/writing/some-article' });
		const current = screen.container.querySelectorAll('[aria-current="page"]');
		expect([...current].map((a) => a.textContent?.trim())).toEqual(['Writing', 'Writing']);
	});

	it('marks a section on its own page', async () => {
		const screen = await render(SiteNav, { pathname: '/work' });
		const current = screen.container.querySelectorAll('[aria-current="page"]');
		expect([...current].map((a) => a.getAttribute('href'))).toEqual(['/work', '/work']);
	});

	it('does not mistake a longer path for a section', async () => {
		const screen = await render(SiteNav, { pathname: '/workshop' });
		expect(screen.container.querySelectorAll('[aria-current]')).toHaveLength(0);
	});

	it('marks nothing on the landing page', async () => {
		const screen = await render(SiteNav, { pathname: '/' });
		expect(screen.container.querySelectorAll('[aria-current]')).toHaveLength(0);
	});

	it('folds into a menu on small screens that closes after a pick', async () => {
		await page.viewport(375, 812);
		const screen = await render(SiteNav, { pathname: '/' });
		const menu = screen.container.querySelector('#site-menu') as HTMLElement;
		const inline = screen.container.querySelector('.nav-link') as HTMLElement;
		await expect.element(page.elementLocator(inline)).not.toBeVisible();

		await menuButton(screen).click();
		expect(menu.matches(':popover-open')).toBe(true);

		await page.elementLocator(menu).getByRole('link', { name: 'About' }).click();
		expect(menu.matches(':popover-open')).toBe(false);
	});
});
