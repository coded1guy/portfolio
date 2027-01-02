import { afterEach, describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render, type RenderResult } from 'vitest-browser-svelte';
import SiteFooter from './SiteFooter.svelte';
import { copyright, footer } from '#lib/content/footer.ts';
import { contact, navLinks, resume, site, type Resume } from '#lib/content/site.ts';

type Screen = RenderResult<typeof SiteFooter>;

const noFile: Resume = { ...resume, href: undefined };
const box = (screen: Screen, selector: string) => (screen.container.querySelector(selector) as HTMLElement).getBoundingClientRect();
const links = (screen: Screen, name: string) =>
	[...screen.getByRole('list', { name }).element().querySelectorAll('a')].map((a) => ({ label: a.textContent?.trim(), href: a.getAttribute('href') }));

afterEach(() => {
	document.body.style.paddingTop = '';
	document.body.style.paddingBottom = '';
	window.scrollTo(0, 0);
});

describe('SiteFooter', () => {
	it('is the page’s footer: the logo home and where I am', async () => {
		const screen = await render(SiteFooter, { pathname: '/' });
		await expect.element(screen.getByRole('contentinfo')).toBeVisible();
		await expect.element(screen.getByRole('link', { name: `${site.name}, home` })).toHaveAttribute('href', '/');
		await expect.element(screen.getByText(footer.where)).toBeVisible();
	});

	it('links the resume in static/', () => {
		expect(resume.href).toBe('/resume.pdf');
	});

	it('hides the resume block when there is no resume', async () => {
		const screen = await render(SiteFooter, { pathname: '/', resume: noFile });
		expect(screen.container.querySelector('.resume')).toBeNull();
		expect(screen.container.querySelector('a[download]')).toBeNull();
	});

	it('offers the resume to take away', async () => {
		const screen = await render(SiteFooter, { pathname: '/' });
		await expect.element(screen.getByRole('heading', { level: 2, name: footer.resume.title })).toBeVisible();
		await expect.element(screen.getByText(footer.resume.line)).toBeVisible();
		const download = screen.getByRole('link', { name: resume.label });
		await expect.element(download).toHaveAttribute('href', '/resume.pdf');
		await expect.element(download).toHaveAttribute('download', resume.file);
		expect(getComputedStyle(download.element()).cursor).toBe('pointer');
		await expect.element(screen.getByText(footer.resume.format, { exact: true })).toBeVisible();
	});

	it('links every page, marking the one you are on', async () => {
		const screen = await render(SiteFooter, { pathname: '/about' });
		await expect.element(screen.getByRole('navigation', { name: 'Footer' })).toBeVisible();
		expect(links(screen, footer.headings.pages)).toEqual(navLinks.map((l) => ({ label: l.label, href: l.href })));
		await expect.element(screen.getByRole('navigation', { name: 'Footer' }).getByRole('link', { name: 'About' })).toHaveAttribute('aria-current', 'page');
	});

	it('links the landing sections: “on this page” at home, “on the home page” elsewhere', async () => {
		const home = await render(SiteFooter, { pathname: '/' });
		expect(links(home, footer.headings.sections)).toEqual(footer.sections.map((l) => ({ label: l.label, href: l.href })));
		home.unmount();
		const about = await render(SiteFooter, { pathname: '/about' });
		await expect.element(about.getByRole('heading', { name: footer.headings.sectionsElsewhere })).toBeVisible();
		expect(links(about, footer.headings.sectionsElsewhere).map((l) => l.href)).toEqual(['/#problems', '/#services', '/#experience', '/#skills']);
	});

	it('says where to find me: email in place, LinkedIn and GitHub in a new tab', async () => {
		const screen = await render(SiteFooter, { pathname: '/' });
		const email = screen.getByRole('link', { name: 'Email' });
		await expect.element(email).toHaveAttribute('href', `mailto:${contact.email}`);
		await expect.element(email).not.toHaveAttribute('target');
		for (const [name, href] of [
			['LinkedIn', contact.linkedin],
			['GitHub', contact.github]
		] as const) {
			const link = screen.getByRole('link', { name: `${name} ${footer.newTab}` });
			await expect.element(link).toHaveAttribute('href', href);
			await expect.element(link).toHaveAttribute('target', '_blank');
			await expect.element(link).toHaveAttribute('rel', 'noopener noreferrer');
		}
	});

	it('closes with the copyright for the year', async () => {
		const screen = await render(SiteFooter, { pathname: '/', year: 2031 });
		await expect.element(screen.getByText(copyright(2031, site.name))).toBeVisible();
		expect(copyright(2031, site.name)).toBe('© 2031 Emmanuel Olubiyi. All rights reserved.');
	});

	it('goes back to the top without touching the address', async () => {
		document.body.style.paddingTop = '3000px';
		const screen = await render(SiteFooter, { pathname: '/' });
		screen.container.querySelector('.site-footer')?.scrollIntoView();
		await expect.poll(() => scrollY).toBeGreaterThan(1000);
		await screen.getByRole('link', { name: footer.top }).click();
		await expect.poll(() => scrollY, { timeout: 3000 }).toBe(0);
		expect(location.hash).toBe('');
	});

	describe('my name across the bottom', () => {
		for (const [width, height] of [
			[1440, 900],
			[390, 844]
		] as const) {
			it(`spans the content width at ${width}px, hidden from assistive tech`, async () => {
				await page.viewport(width, height);
				const screen = await render(SiteFooter, { pathname: '/' });
				const signature = screen.container.querySelector('.signature') as HTMLElement;
				expect(signature.getAttribute('aria-hidden')).toBe('true');
				const fit = signature.querySelector('.fit') as HTMLElement;
				const name = fit.querySelector('span') as HTMLElement;
				expect(Math.abs(name.scrollWidth - fit.clientWidth)).toBeLessThanOrEqual(3);
				expect(Number(getComputedStyle(name).opacity)).toBeCloseTo(0.28);
				// Cut by the page: only part of the line shows.
				expect(fit.clientHeight).toBeLessThan(name.getBoundingClientRect().height);
			});
		}
	});

	it('puts the links beside the resume on desktops and under it on phones', async () => {
		await page.viewport(1440, 900);
		const screen = await render(SiteFooter, { pathname: '/' });
		expect(box(screen, '.links').left).toBeGreaterThan(box(screen, '.resume').right);
		await page.viewport(390, 844);
		await expect.poll(() => box(screen, '.links').top).toBeGreaterThan(box(screen, '.resume').bottom);
		expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(390);
	});
});
