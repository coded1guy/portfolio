import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render, type RenderResult } from 'vitest-browser-svelte';
import SiteNav from './SiteNav.svelte';
import { navLinks, resume } from '#lib/content/site.ts';

const header = (screen: RenderResult<typeof SiteNav>) => screen.container.querySelector('header') as HTMLElement;
const menu = () => document.getElementById('site-menu') as HTMLElement;
/** Park the pointer low on the page, away from the nav (hovering the nav keeps it in view). */
const pointerAway = async () => {
	const spot = document.createElement('div');
	spot.style.cssText = 'position:fixed;left:0;bottom:0;width:40px;height:40px';
	document.body.append(spot);
	await page.elementLocator(spot).hover();
	spot.remove();
};
const menuButton = (screen: RenderResult<typeof SiteNav>) =>
	page.elementLocator(screen.container.querySelector('header .icon-button') as HTMLElement);

// Links would navigate the test frame away.
const stay = (event: Event) => {
	if (event.target instanceof Element && event.target.closest('a')) event.preventDefault();
};
beforeEach(() => document.addEventListener('click', stay));
afterEach(() => {
	document.removeEventListener('click', stay);
	document.body.style.height = '';
	window.scrollTo(0, 0);
});

describe('SiteNav', () => {
	it('links home through the logo', async () => {
		const screen = await render(SiteNav, { pathname: '/' });
		await expect.element(screen.getByRole('link', { name: 'Emmanuel Olubiyi, home' }).first()).toHaveAttribute('href', '/');
	});

	it('shows every page, Home then About first, inline on wide screens', async () => {
		await page.viewport(1280, 800);
		const screen = await render(SiteNav, { pathname: '/' });
		const nav = page.getByRole('navigation', { name: 'Main' });
		expect(navLinks.map((l) => l.label)).toEqual(['Home', 'About', 'Work', 'Writing', 'Contact']);
		for (const link of navLinks) await expect.element(nav.getByRole('link', { name: link.label, exact: true })).toBeVisible();
		await expect.element(menuButton(screen)).not.toBeVisible();
	});

	it('marks the current page, including pages inside a section', async () => {
		await page.viewport(1280, 800);
		const screen = await render(SiteNav, { pathname: '/writing/some-article' });
		const current = screen.container.querySelectorAll('header [aria-current="page"]');
		expect([...current].map((a) => a.getAttribute('href'))).toEqual(['/writing']);
		expect(menu().querySelector('[aria-current="page"]')?.getAttribute('href')).toBe('/writing');
	});

	it('marks Home only on the landing page', async () => {
		const landing = await render(SiteNav, { pathname: '/' });
		expect(landing.container.querySelector('header [aria-current="page"]')?.getAttribute('href')).toBe('/');
		await landing.unmount();

		const work = await render(SiteNav, { pathname: '/work' });
		expect(work.container.querySelector('header [aria-current="page"]')?.getAttribute('href')).toBe('/work');
	});

	it('does not mistake a longer path for a section', async () => {
		const screen = await render(SiteNav, { pathname: '/workshop' });
		expect(screen.container.querySelectorAll('header [aria-current]')).toHaveLength(0);
	});

	it('bolds a link on hover without moving its neighbours', async () => {
		await page.viewport(1280, 800);
		const screen = await render(SiteNav, { pathname: '/' });
		// Measure with the real font, or its late arrival moves things instead.
		await document.fonts.load('500 15px "Nunito Sans"');
		await document.fonts.load('700 15px "Nunito Sans"');
		const links = [...screen.container.querySelectorAll<HTMLElement>('header .nav-link')];
		const work = links[1] as HTMLElement;
		const label = work.querySelector('.nav-label .text') as HTMLElement;
		const nextLeft = (links[2] as HTMLElement).getBoundingClientRect().left;

		await page.elementLocator(work).hover();
		await expect.poll(() => getComputedStyle(label).fontWeight).toBe('700');
		expect((links[2] as HTMLElement).getBoundingClientRect().left).toBe(nextLeft);
	});

	it('hides while the page scrolls and comes back on glass when it stops', async () => {
		document.body.style.height = '4000px';
		const screen = await render(SiteNav, { pathname: '/' });
		const nav = header(screen);
		expect(nav.dataset.glass).toBeUndefined();

		// Keep scrolling for a while, as a person would.
		for (let y = 100; y <= 800; y += 50) {
			window.scrollTo(0, y);
			await new Promise((resolve) => setTimeout(resolve, 40));
		}
		expect(nav.dataset.scrolling).toBe('true');
		expect(nav.getBoundingClientRect().bottom).toBeLessThanOrEqual(1);

		await expect.poll(() => nav.dataset.scrolling).toBeUndefined();
		expect(nav.dataset.glass).toBe('true');
		expect(getComputedStyle(nav).backdropFilter).toContain('blur');
		await expect.poll(() => nav.getBoundingClientRect().top).toBe(0);

		window.scrollTo(0, 0);
		await expect.poll(() => nav.dataset.glass).toBeUndefined();
	});

	it('tints its glass to the section beneath it once scrolling stops', async () => {
		document.body.style.height = '4000px';
		const muted = document.createElement('div');
		muted.dataset.surface = 'muted';
		muted.style.cssText = 'position:absolute;left:0;right:0;top:500px;height:1500px';
		document.body.append(muted);
		const screen = await render(SiteNav, { pathname: '/' });
		const nav = header(screen);
		expect(nav.dataset.surface).toBeUndefined();

		window.scrollTo(0, 800);
		await expect.poll(() => nav.dataset.scrolling).toBe('true');
		await expect.poll(() => nav.dataset.surface).toBe('muted');
		await expect.poll(() => getComputedStyle(nav).backgroundColor).not.toBe(getComputedStyle(document.documentElement).backgroundColor);

		window.scrollTo(0, 2600);
		await expect.poll(() => nav.dataset.surface).toBeUndefined();
		muted.remove();
	});

	it('turns taupe over the problem section, cornsilk over the review, sky blue over services and amaranth over the booking aside', async () => {
		document.body.style.height = '6000px';
		const add = (surface: string, top: number) => {
			const el = document.createElement('div');
			el.dataset.surface = surface;
			el.style.cssText = `position:absolute;left:0;right:0;top:${top}px;height:1000px`;
			document.body.append(el);
			return el;
		};
		const muted = add('muted', 500);
		const cornsilk = add('cornsilk', 1500);
		const sky = add('sky', 2500);
		const amaranth = add('amaranth', 3500);
		const screen = await render(SiteNav, { pathname: '/' });
		const nav = header(screen);

		window.scrollTo(0, 800);
		await expect.poll(() => nav.dataset.surface).toBe('muted');
		const taupe = getComputedStyle(nav).backgroundColor;
		window.scrollTo(0, 1800);
		await expect.poll(() => nav.dataset.surface).toBe('cornsilk');
		await expect.poll(() => getComputedStyle(nav).backgroundColor).not.toBe(taupe);
		const yellow = getComputedStyle(nav).backgroundColor;
		window.scrollTo(0, 2800);
		await expect.poll(() => nav.dataset.surface).toBe('sky');
		await expect.poll(() => getComputedStyle(nav).backgroundColor).not.toBe(yellow);
		const blue = getComputedStyle(nav).backgroundColor;
		window.scrollTo(0, 3800);
		await expect.poll(() => nav.dataset.surface).toBe('amaranth');
		await expect.poll(() => getComputedStyle(nav).backgroundColor).not.toBe(blue);
		muted.remove();
		cornsilk.remove();
		sky.remove();
		amaranth.remove();
	});

	it('stays put while scrolling if focus is inside it', async () => {
		document.body.style.height = '4000px';
		const screen = await render(SiteNav, { pathname: '/' });
		const nav = header(screen);
		(nav.querySelector('a') as HTMLElement).focus();
		window.scrollTo(0, 600);
		await expect.poll(() => nav.dataset.scrolling).toBe('true');
		expect(getComputedStyle(nav).transform).toBe('none');
	});

	it('steps aside when the reader goes quiet, and comes back when they move', async () => {
		document.body.style.height = '4000px';
		window.scrollTo(0, 600);
		const screen = await render(SiteNav, { pathname: '/', idleMs: 1200 });
		const nav = header(screen);
		await expect.poll(() => nav.dataset.scrolling).toBeUndefined();
		await pointerAway();

		await expect.poll(() => nav.dataset.idle, { timeout: 3000 }).toBe('true');
		await expect.poll(() => nav.getBoundingClientRect().bottom, { timeout: 3000 }).toBeLessThanOrEqual(0);

		window.dispatchEvent(new PointerEvent('pointermove'));
		await expect.poll(() => nav.dataset.idle).toBeUndefined();
		await expect.poll(() => nav.getBoundingClientRect().top, { timeout: 3000 }).toBe(0);
	});

	it('stays in view when quiet at the top of the page', async () => {
		const screen = await render(SiteNav, { pathname: '/', idleMs: 200 });
		const nav = header(screen);
		await new Promise((resolve) => setTimeout(resolve, 500));
		expect(nav.dataset.idle).toBeUndefined();
		await expect.poll(() => Math.round(nav.getBoundingClientRect().top)).toBe(0);
	});

	it('stays in view when quiet if focus is inside it', async () => {
		document.body.style.height = '4000px';
		window.scrollTo(0, 600);
		const screen = await render(SiteNav, { pathname: '/', idleMs: 200 });
		const nav = header(screen);
		(nav.querySelector('a') as HTMLElement).focus();
		await expect.poll(() => nav.dataset.idle, { timeout: 2000 }).toBe('true');
		expect(getComputedStyle(nav).transform).toBe('none');
	});

	it('opens a full-screen menu on phones that closes after a pick', async () => {
		await page.viewport(375, 812);
		const screen = await render(SiteNav, { pathname: '/' });
		const inline = screen.container.querySelector('.nav-link') as HTMLElement;
		await expect.element(page.elementLocator(inline)).not.toBeVisible();

		const button = menuButton(screen);
		await expect.element(button).toHaveAccessibleName('Open menu');
		await button.click();
		expect(menu().matches(':popover-open')).toBe(true);
		await expect.poll(() => menu().getBoundingClientRect().width).toBe(375);
		expect(menu().getBoundingClientRect().height).toBe(812);

		await page.getByRole('navigation', { name: 'Menu' }).getByRole('link', { name: 'About' }).click();
		expect(menu().matches(':popover-open')).toBe(false);
	});

	it('has no resume button until the PDF is added', async () => {
		await page.viewport(1280, 800);
		expect(resume.href).toBeUndefined();
		const screen = await render(SiteNav, { pathname: '/' });
		expect(screen.container.querySelector('.resume-pill')).toBeNull();
		expect(document.querySelector('.menu-resume')).toBeNull();
	});

	it('offers the resume after the links on wide screens, and at the foot of the phone menu', async () => {
		const withFile = { ...resume, href: '/resume.pdf' };
		await page.viewport(1280, 800);
		const screen = await render(SiteNav, { pathname: '/', resume: withFile });
		const pill = page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: `${resume.navLabel} (PDF)` });
		await expect.element(pill).toBeVisible();
		await expect.element(pill).toHaveAttribute('href', '/resume.pdf');
		await expect.element(pill).toHaveAttribute('download', resume.file);
		const contact = page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Contact', exact: true });
		expect(pill.element().getBoundingClientRect().left).toBeGreaterThan(contact.element().getBoundingClientRect().right);
		expect(getComputedStyle(pill.element()).cursor).toBe('pointer');

		await page.viewport(375, 812);
		await menuButton(screen).click();
		const inMenu = page.getByRole('navigation', { name: 'Menu' }).getByRole('link', { name: `${resume.label} (PDF)` });
		await expect.element(inMenu).toBeVisible();
		await expect.poll(() => Math.round(inMenu.element().getBoundingClientRect().bottom)).toBeGreaterThan(812 - 60);
		await inMenu.click();
		expect(menu().matches(':popover-open')).toBe(false);
	});

	it('opens a 500px panel on tablets, with a close button', async () => {
		await page.viewport(820, 1180);
		const screen = await render(SiteNav, { pathname: '/' });
		await menuButton(screen).click();
		await expect.poll(() => menu().getBoundingClientRect().width).toBe(500);
		await expect.poll(() => menu().getBoundingClientRect().right).toBe(820);

		await page.getByRole('button', { name: 'Close menu' }).click();
		expect(menu().matches(':popover-open')).toBe(false);
	});

	it('locks the page behind the open menu', async () => {
		await page.viewport(375, 812);
		const screen = await render(SiteNav, { pathname: '/' });
		await menuButton(screen).click();
		expect(getComputedStyle(document.documentElement).overflow).toBe('hidden');
		menu().hidePopover();
	});
});
