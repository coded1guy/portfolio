import { afterEach, describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render, type RenderResult } from 'vitest-browser-svelte';
import Problems from './Problems.svelte';
import { problemGroups, problemIntro, problems } from '#lib/content/problems.ts';

type Screen = RenderResult<typeof Problems>;

const row = (n: number) => document.getElementById(`problem-${n}`) as HTMLButtonElement;
const caseOf = (n: number) => document.getElementById(`case-${n}`) as HTMLElement;
const openRows = () => [...document.querySelectorAll('.row[aria-expanded="true"]')].map((el) => el.id);
const section = (screen: Screen) => screen.container.querySelector('.problems') as HTMLElement;
const shown = (root: HTMLElement, selector: string) => getComputedStyle(root.querySelector(selector) as HTMLElement).display !== 'none';
const board = (screen: Screen) => screen.container.querySelector('.board') as HTMLElement;

/** Park the pointer away from the list (hovering it pauses auto-advance). */
const pointerAway = async () => {
	const spot = document.createElement('div');
	spot.style.cssText = 'position:fixed;right:0;bottom:0;width:20px;height:20px;z-index:99';
	document.body.append(spot);
	await page.elementLocator(spot).hover();
	spot.remove();
};

afterEach(() => {
	document.body.style.paddingTop = '';
	window.scrollTo(0, 0);
});

describe('Problems', () => {
	it('shows the headline, the four groups and all ten problems', async () => {
		const screen = await render(Problems, { autoplayMs: 0 });
		await expect.element(screen.getByRole('heading', { level: 2, name: problemIntro.headline })).toBeVisible();
		await expect.element(screen.getByText(problemIntro.sub)).toBeVisible();
		expect(screen.getByRole('heading', { level: 3 }).elements().map((h) => h.textContent)).toEqual([...problemGroups]);
		expect(screen.getByRole('heading', { level: 4 }).elements().map((h) => h.textContent?.trim().replace(/^\d+\s*/, ''))).toEqual(
			problems.map((p) => p.title)
		);
		expect(problems).toHaveLength(10);
	});

	it('opens the first case to begin with, labelled by its row', async () => {
		await render(Problems, { autoplayMs: 0 });
		expect(openRows()).toEqual(['problem-1']);
		expect(row(1).getAttribute('aria-controls')).toBe('case-1');
		await expect.element(page.elementLocator(caseOf(1))).toBeVisible();
		await expect.element(page.elementLocator(caseOf(1))).toHaveAccessibleName(`01 ${problems[0]?.title}`);
		// Closed cases are out of reach: no focus, nothing read out.
		expect(caseOf(2).inert).toBe(true);
		expect(getComputedStyle(caseOf(2)).visibility).toBe('hidden');
	});

	describe('from 1024px: list and panel', () => {
		it('opens a case beside the list, and keeps it open when clicked again', async () => {
			await page.viewport(1280, 800);
			await render(Problems, { autoplayMs: 0 });
			await page.elementLocator(row(4)).click();
			expect(openRows()).toEqual(['problem-4']);
			await expect.element(page.elementLocator(caseOf(4))).toBeVisible();

			await page.elementLocator(row(4)).click();
			expect(openRows()).toEqual(['problem-4']);

			// The case sits to the right of the list.
			expect(caseOf(4).getBoundingClientRect().left).toBeGreaterThan(row(4).getBoundingClientRect().right);
		});

		it('glides the highlight to the open row', async () => {
			await page.viewport(1280, 800);
			const screen = await render(Problems, { autoplayMs: 0 });
			const marker = screen.container.querySelector('.marker') as HTMLElement;
			await expect.poll(() => marker.dataset.ready).toBe('true');

			await page.elementLocator(row(7)).click();
			const target = row(7).getBoundingClientRect().top - board(screen).getBoundingClientRect().top;
			await expect.poll(() => Math.round(marker.getBoundingClientRect().top - board(screen).getBoundingClientRect().top)).toBe(Math.round(target));
		});

		it('moves through the list with the arrow keys, Home and End, opening as it goes', async () => {
			await page.viewport(1280, 800);
			await render(Problems, { autoplayMs: 0 });
			row(1).focus();
			await userEvent.keyboard('{ArrowDown}');
			expect(document.activeElement).toBe(row(2));
			expect(openRows()).toEqual(['problem-2']);

			await userEvent.keyboard('{End}');
			expect(openRows()).toEqual(['problem-10']);
			await userEvent.keyboard('{ArrowDown}');
			expect(openRows()).toEqual(['problem-1']);
			await userEvent.keyboard('{ArrowUp}');
			expect(openRows()).toEqual(['problem-10']);
			await userEvent.keyboard('{Home}');
			expect(document.activeElement).toBe(row(1));

			// Other keys are left alone.
			await userEvent.keyboard('{ArrowRight}');
			expect(openRows()).toEqual(['problem-1']);
		});

		it('steps with the previous and next buttons, wrapping round, with one Next control per width', async () => {
			// Wide screens: the named Next pill, no bare arrow beside it.
			await page.viewport(1280, 800);
			await render(Problems, { autoplayMs: 0 });
			expect(shown(caseOf(1), '.step-next')).toBe(false);
			expect(shown(caseOf(1), '.next-link')).toBe(true);
			await page.elementLocator(caseOf(1)).getByRole('button', { name: 'Previous problem' }).click();
			expect(openRows()).toEqual(['problem-10']);
			await page.elementLocator(caseOf(10)).getByRole('button', { name: `Next: ${problems[0]?.title}` }).click();
			expect(openRows()).toEqual(['problem-1']);

			// Small laptops: the name would wrap, so the arrow takes its place.
			await page.viewport(1100, 800);
			await expect.poll(() => shown(caseOf(1), '.next-link')).toBe(false);
			expect(shown(caseOf(1), '.step-next')).toBe(true);
			await page.elementLocator(caseOf(1)).getByRole('button', { name: 'Next problem' }).click();
			expect(openRows()).toEqual(['problem-2']);
		});

		it('fits the case panel and the list side by side within a 1280×720 screen', async () => {
			await page.viewport(1280, 720);
			const screen = await render(Problems, { autoplayMs: 0 });
			const s = section(screen).getBoundingClientRect();
			expect(Math.round(s.height)).toBe(720);
			expect(board(screen).getBoundingClientRect().bottom - s.top).toBeLessThanOrEqual(720);
		});
	});

	describe('auto-advance', () => {
		it('moves on by itself while in view, and stops for good once someone takes over', async () => {
			await page.viewport(1280, 800);
			const screen = await render(Problems, { autoplayMs: 250 });
			await pointerAway();
			await expect.poll(() => board(screen).dataset.inview).toBe('true');
			await expect.poll(openRows, { timeout: 3000 }).toEqual(['problem-2']);

			await page.elementLocator(row(5)).click();
			expect(screen.container.querySelector('.progress')).toBeNull();
			await new Promise((resolve) => setTimeout(resolve, 600));
			expect(openRows()).toEqual(['problem-5']);
		});

		it('pauses while the pointer is over the list', async () => {
			await page.viewport(1280, 800);
			const screen = await render(Problems, { autoplayMs: 250 });
			await page.elementLocator(row(9)).hover();
			const fill = screen.container.querySelector('.item[data-open] .fill') as HTMLElement;
			expect(getComputedStyle(fill).animationPlayState).toBe('paused');
			await new Promise((resolve) => setTimeout(resolve, 600));
			expect(openRows()).toEqual(['problem-1']);
		});

		it('ignores other animations ending in the board', async () => {
			await page.viewport(1280, 800);
			const screen = await render(Problems, { autoplayMs: 0 });
			row(1).dispatchEvent(new AnimationEvent('animationend', { bubbles: true, animationName: 'problem-rise' }));
			expect(openRows()).toEqual(['problem-1']);
			expect(screen.container.querySelector('.progress')).toBeNull();
		});
	});

	describe('below 1024px: an accordion', () => {
		it('opens a case under its row, and closes it on a second tap', async () => {
			await page.viewport(390, 844);
			await render(Problems, { autoplayMs: 0 });
			await page.elementLocator(row(3)).click();
			expect(openRows()).toEqual(['problem-3']);
			const top = caseOf(3).getBoundingClientRect().top;
			expect(top).toBeGreaterThanOrEqual(row(3).getBoundingClientRect().bottom - 1);
			expect(top).toBeLessThan(row(4).getBoundingClientRect().top);

			await page.elementLocator(row(3)).click();
			expect(openRows()).toEqual([]);
			await expect.poll(() => getComputedStyle(caseOf(3)).visibility).toBe('hidden');
		});

		it('moves focus with the arrow keys without opening anything', async () => {
			await page.viewport(390, 844);
			await render(Problems, { autoplayMs: 0 });
			row(1).focus();
			await userEvent.keyboard('{ArrowDown}');
			expect(document.activeElement).toBe(row(2));
			expect(openRows()).toEqual(['problem-1']);
		});

		it('opens the next one from the "Next" link', async () => {
			await page.viewport(390, 844);
			await render(Problems, { autoplayMs: 0 });
			await page.elementLocator(caseOf(1)).getByRole('button', { name: `Next: ${problems[1]?.title}` }).click();
			expect(openRows()).toEqual(['problem-2']);
		});

		it('hides the panel-only parts', async () => {
			await page.viewport(390, 844);
			await render(Problems, { autoplayMs: 9000 });
			const open = caseOf(1);
			for (const selector of ['.top', '.case-title', '.step', '.progress']) {
				expect(getComputedStyle(open.querySelector(selector) as HTMLElement).display, selector).toBe('none');
			}
		});

		it('opens the first case when it grows into the desktop layout with nothing open', async () => {
			await page.viewport(390, 844);
			await render(Problems, { autoplayMs: 0 });
			await page.elementLocator(row(1)).click();
			expect(openRows()).toEqual([]);
			await page.viewport(1280, 800);
			await expect.poll(openRows).toEqual(['problem-1']);
		});
	});

	describe('entrance', () => {
		it('waits off screen, then plays in once scrolled to', async () => {
			document.body.style.paddingTop = '3000px';
			const screen = await render(Problems, { autoplayMs: 0 });
			expect(section(screen).dataset.armed).toBe('true');
			expect(section(screen).dataset.revealed).toBeUndefined();
			expect(getComputedStyle(screen.container.querySelector('.headline') as HTMLElement).opacity).toBe('0');

			section(screen).scrollIntoView();
			await expect.poll(() => section(screen).dataset.revealed).toBe('true');
			await expect.poll(() => getComputedStyle(screen.container.querySelector('.headline') as HTMLElement).opacity).toBe('1');
		});

		it('shows straight away, with no entrance, when already on screen', async () => {
			const screen = await render(Problems, { autoplayMs: 0 });
			expect(section(screen).dataset.revealed).toBe('true');
			expect(section(screen).dataset.armed).toBeUndefined();
		});
	});

	it('asks the nav for taupe glass', async () => {
		const screen = await render(Problems, { autoplayMs: 0 });
		expect(section(screen).dataset.surface).toBe('muted');
	});
});
