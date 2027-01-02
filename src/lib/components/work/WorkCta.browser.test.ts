import { afterEach, describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render, type RenderResult } from 'vitest-browser-svelte';
import WorkCta from './WorkCta.svelte';
import { work } from '#lib/content/work.ts';

type Screen = RenderResult<typeof WorkCta>;

const aside = (screen: Screen) => screen.container.querySelector('.work') as HTMLElement;
const box = (screen: Screen, selector: string) => (screen.container.querySelector(selector) as HTMLElement).getBoundingClientRect();
const lines = (screen: Screen) => [...screen.container.querySelectorAll<HTMLElement>('.line')].map((line) => line.getBoundingClientRect());

afterEach(() => {
	document.body.style.paddingTop = '';
	window.scrollTo(0, 0);
});

describe('WorkCta', () => {
	it('is a labelled aside with the big question, two lines and one button, and no email', async () => {
		const screen = await render(WorkCta);
		const title = `${work.question} ${work.answer}`;
		await expect.element(screen.getByRole('complementary', { name: title })).toBeVisible();
		await expect.element(screen.getByRole('heading', { level: 2, name: title })).toBeVisible();
		await expect.element(screen.getByText(work.kicker)).toBeVisible();
		for (const line of work.lines) await expect.element(screen.getByText(line)).toBeVisible();
		expect(screen.container.querySelector('.lines')?.textContent?.trim()).toBe(work.lines.join(' '));

		const links = screen.container.querySelectorAll('a');
		expect(links).toHaveLength(1);
		const link = screen.getByRole('link', { name: work.action.label });
		await expect.element(link).toHaveAttribute('href', '/contact');
		expect(getComputedStyle(link.element()).cursor).toBe('pointer');
		expect(screen.container.querySelector('a[href^="mailto:"]')).toBeNull();
	});

	it('puts the answer in brand red under the question', async () => {
		const screen = await render(WorkCta);
		expect(box(screen, '.answer').top).toBeGreaterThanOrEqual(box(screen, '.ask').bottom - 1);
		const brand = getComputedStyle(document.documentElement).getPropertyValue('--color-brand').trim();
		const probe = document.createElement('i');
		probe.style.color = brand;
		document.body.append(probe);
		expect(getComputedStyle(screen.container.querySelector('.answer') as HTMLElement).color).toBe(getComputedStyle(probe).color);
		probe.remove();
	});

	it('on desktops: a short band, "Tell me…" starts its own line, and the button sits right of the lines', async () => {
		await page.viewport(1440, 900);
		const screen = await render(WorkCta);
		expect(box(screen, '.work').height).toBeLessThan(600);
		const [first, second] = lines(screen) as [DOMRect, DOMRect];
		expect(second.top).toBeGreaterThanOrEqual(first.bottom - 1);
		expect(second.left).toBe(first.left);
		expect(box(screen, '.lines').right).toBeLessThan(box(screen, '.action').left);
	});

	it('on phones: the lines wrap freely and the button follows them', async () => {
		await page.viewport(390, 844);
		const screen = await render(WorkCta);
		await expect.poll(() => box(screen, '.action').top).toBeGreaterThan(box(screen, '.lines').bottom);
		expect(getComputedStyle(screen.container.querySelector('.line') as HTMLElement).display).toBe('inline');
	});

	describe('entrance', () => {
		it('waits off screen, then plays in once scrolled to', async () => {
			document.body.style.paddingTop = '3000px';
			const screen = await render(WorkCta);
			expect(aside(screen).dataset.armed).toBe('true');
			expect(aside(screen).dataset.revealed).toBeUndefined();
			const question = () => Number(getComputedStyle(screen.container.querySelector('.question') as HTMLElement).opacity);
			expect(question()).toBe(0);

			aside(screen).scrollIntoView();
			await expect.poll(() => aside(screen).dataset.revealed).toBe('true');
			await expect.poll(question, { timeout: 3000 }).toBeGreaterThan(0.99);
		});

		it('shows straight away, with no entrance, when already on screen', async () => {
			const screen = await render(WorkCta);
			expect(aside(screen).dataset.revealed).toBe('true');
			expect(aside(screen).dataset.armed).toBeUndefined();
		});
	});

	it('is light sky, and asks the nav for sky glass', async () => {
		const screen = await render(WorkCta);
		expect(aside(screen).dataset.surface).toBe('sky');
		expect(getComputedStyle(aside(screen)).backgroundColor).toBe('rgb(226, 242, 255)');
	});
});
