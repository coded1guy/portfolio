import { afterEach, describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render, type RenderResult } from 'vitest-browser-svelte';
import ReviewCta from './ReviewCta.svelte';
import { review } from '#lib/content/review.ts';

type Screen = RenderResult<typeof ReviewCta>;

const section = (screen: Screen) => screen.container.querySelector('.review') as HTMLElement;
const box = (screen: Screen, selector: string) => (screen.container.querySelector(selector) as HTMLElement).getBoundingClientRect();

afterEach(() => {
	document.body.style.paddingTop = '';
	window.scrollTo(0, 0);
});

describe('ReviewCta', () => {
	it('asks the question, lists what a review answers and what planning covers, and offers one way to book', async () => {
		const screen = await render(ReviewCta);
		await expect.element(screen.getByRole('heading', { level: 2, name: review.headline })).toBeVisible();
		await expect.element(screen.getByText(review.sub)).toBeVisible();
		expect(screen.getByRole('heading', { level: 3 }).elements().map((h) => h.textContent)).toEqual([...review.questions.map((q) => q.title), review.plan.title]);
		await expect.element(screen.getByText(review.plan.line)).toBeVisible();
		await expect.element(screen.getByText(review.action.lead)).toBeVisible();
		const button = screen.getByRole('link', { name: 'Contact me now' });
		await expect.element(button).toHaveAttribute('href', '/contact');
		expect(screen.getByRole('link').elements()).toHaveLength(1);
	});

	it('puts the questions beside the copy on desktops and fits a 1280×720 screen', async () => {
		await page.viewport(1280, 720);
		const screen = await render(ReviewCta);
		expect(Math.round(box(screen, '.review').height)).toBe(720);
		expect(box(screen, '.copy').right).toBeLessThan(box(screen, '.questions').left);
		expect(box(screen, '.questions').bottom).toBeLessThanOrEqual(720);
	});

	it('stacks the questions under the copy on phones', async () => {
		await page.viewport(390, 844);
		const screen = await render(ReviewCta);
		expect(box(screen, '.questions').top).toBeGreaterThan(box(screen, '.copy').bottom);
	});

	it('sets the planning card apart from the review questions', async () => {
		const screen = await render(ReviewCta);
		const cards = [...screen.container.querySelectorAll('.question')] as HTMLElement[];
		expect(cards.at(-1)?.classList.contains('plan')).toBe(true);
		expect(cards.at(-1)?.querySelector('.num')?.textContent).toBe('04');
		const fill = (el: HTMLElement | undefined) => getComputedStyle(el as HTMLElement).backgroundColor;
		expect(fill(cards.at(-1))).not.toBe(fill(cards[0]));
	});

	describe('entrance', () => {
		it('waits off screen, then plays in once scrolled to', async () => {
			document.body.style.paddingTop = '3000px';
			const screen = await render(ReviewCta);
			expect(section(screen).dataset.armed).toBe('true');
			expect(section(screen).dataset.revealed).toBeUndefined();
			const first = () => Number(getComputedStyle(screen.container.querySelector('.question') as HTMLElement).opacity);
			expect(first()).toBe(0);

			section(screen).scrollIntoView();
			await expect.poll(() => section(screen).dataset.revealed).toBe('true');
			// The first question starts 180ms in and takes 900ms; CI machines can be slower.
			await expect.poll(first, { timeout: 3000 }).toBeGreaterThan(0.99);
		});

		it('shows straight away, with no entrance, when already on screen', async () => {
			const screen = await render(ReviewCta);
			expect(section(screen).dataset.revealed).toBe('true');
			expect(section(screen).dataset.armed).toBeUndefined();
		});
	});

	it('asks the nav for cornsilk glass', async () => {
		const screen = await render(ReviewCta);
		expect(section(screen).dataset.surface).toBe('cornsilk');
	});
});
