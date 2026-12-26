import { afterEach, describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render, type RenderResult } from 'vitest-browser-svelte';
import Skills from './Skills.svelte';
import { skillRows, skillsIntro, skillsMotion } from '#lib/content/skills.ts';

type Screen = RenderResult<typeof Skills>;

const section = (screen: Screen) => screen.container.querySelector('.skills') as HTMLElement;
const tracks = (screen: Screen) => [...screen.container.querySelectorAll<HTMLElement>('.track')];
const playState = (el: HTMLElement) => getComputedStyle(el).animationPlayState;

afterEach(() => {
	document.body.style.paddingTop = '';
	window.scrollTo(0, 0);
});

describe('Skills', () => {
	it('shows the headline and the line under it', async () => {
		const screen = await render(Skills);
		await expect.element(screen.getByRole('heading', { level: 2, name: skillsIntro.headline })).toBeVisible();
		await expect.element(screen.getByText(skillsIntro.sub)).toBeVisible();
		await expect.element(screen.getByRole('region', { name: skillsIntro.headline })).toBeInTheDocument();
	});

	it('has a row per depth: a heading, its line, and a list of the names', async () => {
		const screen = await render(Skills);
		expect(skillRows.map((r) => r.depth)).toEqual(['hands', 'team', 'explored']);
		for (const row of skillRows) {
			await expect.element(screen.getByRole('heading', { level: 3, name: row.tag })).toBeVisible();
			await expect.element(screen.getByText(row.line)).toBeVisible();
			const list = screen.getByRole('list', { name: row.tag });
			expect([...list.element().querySelectorAll('li')].map((li) => li.textContent)).toEqual([...row.words]);
		}
		expect(skillRows[2]?.words).toEqual(['Go', 'Rust', 'Svelte', '+ what your problem needs']);
	});

	it('repeats each list for the loop, hidden from assistive tech', async () => {
		const screen = await render(Skills);
		const copies = [...screen.container.querySelectorAll('.words.copy')];
		expect(copies).toHaveLength(skillRows.length);
		for (const copy of copies) expect(copy.getAttribute('aria-hidden')).toBe('true');
		expect(screen.getByRole('list').elements()).toHaveLength(skillRows.length);
	});

	it('drifts while on screen, the middle row the other way, slower for longer rows', async () => {
		const screen = await render(Skills);
		await expect.poll(() => section(screen).dataset.moving).toBe('true');
		const [hands, team, explored] = tracks(screen) as [HTMLElement, HTMLElement, HTMLElement];
		expect(playState(hands)).toBe('running');
		expect(getComputedStyle(team).animationDirection).toBe('reverse');
		expect(getComputedStyle(hands).animationDirection).toBe('normal');
		expect(parseFloat(getComputedStyle(hands).animationDuration)).toBeGreaterThan(parseFloat(getComputedStyle(explored).animationDuration));
	});

	it('stands still off screen', async () => {
		document.body.style.paddingTop = '3000px';
		const screen = await render(Skills);
		await new Promise(requestAnimationFrame);
		expect(section(screen).dataset.moving).toBeUndefined();
		expect(playState(tracks(screen)[0] as HTMLElement)).toBe('paused');
	});

	it('stops a row while the pointer is on its names, but not on the pause button', async () => {
		const screen = await render(Skills);
		await expect.poll(() => section(screen).dataset.moving).toBe('true');
		await userEvent.hover(screen.container.querySelector('.pause') as HTMLElement);
		expect(playState(tracks(screen)[0] as HTMLElement)).toBe('running');
		await userEvent.hover(screen.container.querySelector('.lane') as HTMLElement);
		await expect.poll(() => playState(tracks(screen)[0] as HTMLElement)).toBe('paused');
		expect(playState(tracks(screen)[1] as HTMLElement)).toBe('running');
	});

	it('pauses and plays from one button, which says what it will do', async () => {
		const screen = await render(Skills);
		await expect.poll(() => section(screen).dataset.moving).toBe('true');
		const button = screen.getByRole('button', { name: skillsMotion.pause });
		await expect.element(button).toHaveAttribute('aria-pressed', 'false');
		expect(getComputedStyle(button.element()).cursor).toBe('pointer');

		await button.click();
		const play = screen.getByRole('button', { name: skillsMotion.play });
		await expect.element(play).toHaveAttribute('aria-pressed', 'true');
		expect(section(screen).dataset.moving).toBeUndefined();
		for (const track of tracks(screen)) expect(playState(track)).toBe('paused');

		await play.click();
		await expect.element(screen.getByRole('button', { name: skillsMotion.pause })).toHaveAttribute('aria-pressed', 'false');
		expect(section(screen).dataset.moving).toBe('true');
	});

	describe('on desktops', () => {
		it('fills the screen with the sub beside the headline and every row inside', async () => {
			await page.viewport(1280, 720);
			const screen = await render(Skills);
			const box = (s: string) => (screen.container.querySelector(s) as HTMLElement).getBoundingClientRect();
			expect(Math.round(box('.skills').height)).toBe(720);
			expect(box('.sub').left).toBeGreaterThan(box('.headline').right);
			const last = [...screen.container.querySelectorAll<HTMLElement>('.row')].at(-1) as HTMLElement;
			expect(last.getBoundingClientRect().bottom).toBeLessThanOrEqual(box('.skills').bottom);
		});
	});

	describe('on phones', () => {
		it('stacks the sub under the headline and grows with its content', async () => {
			await page.viewport(390, 844);
			const screen = await render(Skills);
			const box = (s: string) => (screen.container.querySelector(s) as HTMLElement).getBoundingClientRect();
			expect(box('.sub').top).toBeGreaterThan(box('.headline').bottom);
			expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(390);
		});
	});

	describe('entrance', () => {
		it('waits off screen, then plays in once scrolled to', async () => {
			document.body.style.paddingTop = '3000px';
			const screen = await render(Skills);
			expect(section(screen).dataset.armed).toBe('true');
			expect(section(screen).dataset.revealed).toBeUndefined();
			const headline = () => Number(getComputedStyle(screen.container.querySelector('.headline') as HTMLElement).opacity);
			expect(headline()).toBe(0);

			section(screen).scrollIntoView();
			await expect.poll(() => section(screen).dataset.revealed).toBe('true');
			await expect.poll(headline, { timeout: 3000 }).toBeGreaterThan(0.99);
			await expect.poll(() => section(screen).dataset.moving).toBe('true');
		});

		it('shows straight away, with no entrance, when already on screen', async () => {
			const screen = await render(Skills);
			expect(section(screen).dataset.revealed).toBe('true');
			expect(section(screen).dataset.armed).toBeUndefined();
		});
	});

	it('asks the nav for cornsilk glass', async () => {
		const screen = await render(Skills);
		expect(section(screen).dataset.surface).toBe('cornsilk');
	});
});
