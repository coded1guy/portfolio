import { afterEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render, type RenderResult } from 'vitest-browser-svelte';
import Experience from './Experience.svelte';
import { alongTheWay, experienceIntro, stops } from '#lib/content/experience.ts';
import { scrollFor } from '#lib/experience/walk.ts';

type Screen = RenderResult<typeof Experience>;

const section = (screen: Screen) => screen.container.querySelector('.experience') as HTMLElement;
const pin = (screen: Screen) => screen.container.querySelector('.pin') as HTMLElement;
const tab = (n: number) => document.getElementById(`stop-${n}`) as HTMLButtonElement;
const tabs = () => [...document.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
const selected = () => tabs().findIndex((t) => t.getAttribute('aria-selected') === 'true') + 1;
const panel = () => document.getElementById('experience-panel') as HTMLElement;
const summary = () => panel().querySelector('.summary')?.textContent;
const button = (name: string) => document.querySelector<HTMLButtonElement>(`button[aria-label="${name}"]`) as HTMLButtonElement;
/** The last stop, and the one with the footnoted reliability number (1-based). */
const last = stops.length;
const noted = stops.findIndex((s) => s.note) + 1;

/** Scrolls the window so stop `n` (1-based) is the one the pinned section shows. */
function scrollToStop(screen: Screen, n: number) {
	const rect = pin(screen).getBoundingClientRect();
	window.scrollTo({ top: scrollFor(n - 1, stops.length, rect.top + scrollY, rect.height, innerHeight), behavior: 'instant' });
}

afterEach(() => {
	document.body.style.paddingTop = '';
	window.scrollTo({ top: 0, behavior: 'instant' });
});

describe('Experience', () => {
	it('shows the headline, the line under it, and a tab for every role, the first one open', async () => {
		const screen = await render(Experience);
		await expect.element(screen.getByRole('heading', { level: 2, name: experienceIntro.headline })).toBeVisible();
		await expect.element(screen.getByText(experienceIntro.sub)).toBeVisible();
		expect(screen.getByRole('tablist').element().getAttribute('aria-label')).toBe('Roles, earliest to latest');
		expect(tabs().map((t) => t.querySelector('.org')?.textContent)).toEqual(stops.map((s) => s.org));
		expect(selected()).toBe(1);
		expect(panel().getAttribute('aria-labelledby')).toBe('stop-1');
		expect(tabs().filter((t) => t.tabIndex === 0)).toEqual([tab(1)]);
	});

	it('marks the roles that are still going', async () => {
		await render(Experience);
		const now = tabs().flatMap((t, i) => (t.querySelector('.now') ? [stops[i]?.org] : []));
		expect(now).toEqual(stops.filter((s) => s.now).map((s) => s.org));
	});

	it('says, for the open role, what I handled, the impact and the skills', async () => {
		await page.viewport(390, 844);
		await render(Experience);
		await tab(4).click();
		const stop = stops[3]!;
		expect(summary()).toBe(stop.summary);
		expect([...panel().querySelectorAll('.handled li')].map((li) => li.textContent)).toEqual(stop.handled);
		expect([...panel().querySelectorAll('.tile .value')].map((v) => v.textContent)).toEqual(stop.impact.map((i) => i.value));
		expect([...panel().querySelectorAll('.skills li')].map((li) => li.textContent)).toEqual(stop.skills);
		expect([...panel().querySelectorAll('.label')].map((l) => l.textContent)).toEqual(['What I handled', 'Skills', 'Impact']);
	});

	it('footnotes the reliability number: our side, provider outages excluded', async () => {
		await page.viewport(390, 844);
		await render(Experience);
		await tab(noted).click();
		expect(panel().querySelector('.note')?.textContent).toBe('*On our side, provider outages excluded.');
		await tab(noted - 1).click();
		expect(panel().querySelector('.note')).toBeNull();
	});

	it('lists what happened along the way, with the key words picked out', async () => {
		const screen = await render(Experience);
		const items = [...screen.container.querySelectorAll('.along li')];
		expect(items.map((li) => li.textContent?.replace(/\s+/g, ' ').trim())).toEqual(alongTheWay.map((a) => `${a.value} ${a.label.replaceAll('*', '')}`));
		expect(items.map((li) => li.querySelector('b')?.textContent)).toEqual(alongTheWay.map((a) => a.label.split('*')[1]));
	});

	describe('on phones', () => {
		it('is not pinned: the section is as tall as its content', async () => {
			await page.viewport(390, 844);
			const screen = await render(Experience);
			expect(section(screen).dataset.pinned).toBeUndefined();
			expect(getComputedStyle(screen.container.querySelector('.stage') as HTMLElement).position).toBe('static');
		});

		it('opens a role straight away when tapped, and the buttons step through them', async () => {
			await page.viewport(390, 844);
			await render(Experience);
			expect(button('Previous role').disabled).toBe(true);
			await button('Next role').click();
			expect(selected()).toBe(2);
			expect(summary()).toBe(stops[1]?.summary);
			await tab(last).click();
			expect(selected()).toBe(last);
			expect(button('Next role').disabled).toBe(true);
			await button('Previous role').click();
			expect(selected()).toBe(last - 1);
		});

		it('scrolls the rail sideways to the chosen stop', async () => {
			await page.viewport(390, 844);
			await render(Experience);
			const view = document.querySelector('.view') as HTMLElement;
			expect(view.scrollWidth).toBeGreaterThan(view.clientWidth);
			await tab(6).click();
			await expect.poll(() => view.scrollLeft).toBeGreaterThan(0);
		});

		it('puts the impact before the skills', async () => {
			await page.viewport(390, 844);
			await render(Experience);
			const top = (selector: string) => (panel().querySelector(selector) as HTMLElement).getBoundingClientRect().top;
			expect(top('.handled')).toBeLessThan(top('.tiles'));
			expect(top('.tiles')).toBeLessThan(top('.skills'));
		});
	});

	describe('keyboard', () => {
		it('moves along the tabs with the arrow keys, Home and End', async () => {
			await page.viewport(390, 844);
			await render(Experience);
			tab(1).focus();
			await userEvent.keyboard('{ArrowRight}');
			expect(selected()).toBe(2);
			await expect.poll(() => document.activeElement).toBe(tab(2));
			await userEvent.keyboard('{End}');
			expect(selected()).toBe(last);
			await userEvent.keyboard('{ArrowRight}');
			expect(selected()).toBe(last);
			await userEvent.keyboard('{Home}');
			expect(selected()).toBe(1);
			await userEvent.keyboard('{ArrowLeft}');
			expect(selected()).toBe(1);
			await userEvent.keyboard('{Enter}');
			expect(selected()).toBe(1);
		});
	});

	describe('on desktops', () => {
		it('pins the stage while the page scrolls through it, and the scroll walks the rail', async () => {
			await page.viewport(1440, 900);
			const screen = await render(Experience);
			expect(section(screen).dataset.pinned).toBe('true');
			expect(pin(screen).getBoundingClientRect().height).toBeGreaterThan(900 * 3);
			scrollToStop(screen, 4);
			await expect.poll(selected).toBe(4);
			expect(Math.round((screen.container.querySelector('.stage') as HTMLElement).getBoundingClientRect().top)).toBe(0);
			scrollToStop(screen, last);
			await expect.poll(selected).toBe(last);
			scrollToStop(screen, 1);
			await expect.poll(selected).toBe(1);
		});

		it('slides the rail so the active stop sits a third of the way in', async () => {
			await page.viewport(1440, 900);
			const screen = await render(Experience);
			const rail = screen.container.querySelector('.rail') as HTMLElement;
			expect(rail.style.getPropertyValue('--offset')).toBe('0px');
			// The first stop starts at the page margin, not under the fade (and the rail is never scrolled by hand).
			expect((document.querySelector('.view') as HTMLElement).scrollLeft).toBe(0);
			expect(Math.round(tab(1).getBoundingClientRect().left)).toBe(80);
			scrollToStop(screen, 6);
			await expect.poll(selected).toBe(6);
			await expect.poll(() => parseFloat(rail.style.getPropertyValue('--offset'))).toBeGreaterThan(0);
			await expect.poll(() => tab(6).getBoundingClientRect().left, { timeout: 3000 }).toBeLessThan(1440 / 2);
		});

		it('scrolls the page to a stop when the buttons or a stop are used', async () => {
			await page.viewport(1440, 900);
			const screen = await render(Experience);
			scrollToStop(screen, 1);
			await button('Next role').click();
			expect(selected()).toBe(2);
			await expect.poll(() => scrollY, { timeout: 3000 }).toBeGreaterThan(100);
			await tab(5).click();
			expect(selected()).toBe(5);
			// It stays on the chosen stop while the page scrolls past the ones between.
			await expect.poll(selected, { timeout: 3000 }).toBe(5);
		});

		it('holds the chosen stop through a slow scroll, until the page gets there', async () => {
			await page.viewport(1440, 900);
			const screen = await render(Experience);
			scrollToStop(screen, 1);
			await new Promise(requestAnimationFrame);
			const seen: number[] = [];
			const watch = () => seen.push(selected());
			addEventListener('scroll', watch);
			await tab(7).click();
			// Two seconds have gone by mid-scroll, as on a slow phone or a busy laptop.
			const now = performance.now.bind(performance);
			const late = vi.spyOn(performance, 'now').mockImplementation(() => now() + 2000);
			try {
				await expect.poll(() => scrollY, { timeout: 4000 }).toBeGreaterThan(pin(screen).offsetTop + 5 * innerHeight * 0.5 - 2);
				await new Promise((done) => setTimeout(done, 100));
				expect(seen.length).toBeGreaterThan(0);
				expect(new Set(seen)).toEqual(new Set([7]));
				expect(selected()).toBe(7);
			} finally {
				late.mockRestore();
				removeEventListener('scroll', watch);
			}
		});

		it('walks the rail with the left and right arrow keys while it fills the screen', async () => {
			await page.viewport(1440, 900);
			const screen = await render(Experience);
			scrollToStop(screen, 2);
			await expect.poll(selected).toBe(2);
			(document.activeElement as HTMLElement | null)?.blur();
			await userEvent.keyboard('{ArrowRight}');
			expect(selected()).toBe(3);
			await userEvent.keyboard('{ArrowLeft}');
			expect(selected()).toBe(2);
			// Not with a modifier held.
			await userEvent.keyboard('{Shift>}{ArrowRight}{/Shift}');
			expect(selected()).toBe(2);
		});

		it('leaves the arrow keys alone when the section is not filling the screen', async () => {
			await page.viewport(1440, 900);
			document.body.style.paddingTop = '2000px';
			await render(Experience);
			await userEvent.keyboard('{ArrowRight}');
			expect(selected()).toBe(1);
		});

		it.each([
			[1280, 720],
			[1024, 768]
		])('fits every role on a %i×%i screen', async (width, height) => {
			await page.viewport(width, height);
			const screen = await render(Experience);
			for (let n = 1; n <= stops.length; n++) {
				scrollToStop(screen, n);
				await expect.poll(selected).toBe(n);
				expect(panel().getBoundingClientRect().bottom).toBeLessThanOrEqual(height);
			}
		});
	});

	describe('entrance', () => {
		it('waits off screen, then plays in once scrolled to', async () => {
			document.body.style.paddingTop = '3000px';
			const screen = await render(Experience);
			expect(section(screen).dataset.armed).toBe('true');
			expect(section(screen).dataset.revealed).toBeUndefined();
			const card = () => Number(getComputedStyle(panel()).opacity);
			expect(card()).toBe(0);
			section(screen).scrollIntoView();
			await expect.poll(() => section(screen).dataset.revealed).toBe('true');
			await expect.poll(card, { timeout: 3000 }).toBeGreaterThan(0.99);
		});

		it('shows straight away, with no entrance, when already on screen', async () => {
			const screen = await render(Experience);
			expect(section(screen).dataset.revealed).toBe('true');
			expect(section(screen).dataset.armed).toBeUndefined();
		});
	});

	it('asks the nav for the plain page glass', async () => {
		const screen = await render(Experience);
		expect(section(screen).dataset.surface).toBe('page');
	});
});
