import { afterEach, describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render, type RenderResult } from 'vitest-browser-svelte';
import TalkCta from './TalkCta.svelte';
import { talk } from '#lib/content/talk.ts';

type Screen = RenderResult<typeof TalkCta>;

const aside = (screen: Screen) => screen.container.querySelector('.talk') as HTMLElement;
const box = (screen: Screen, selector: string) => (screen.container.querySelector(selector) as HTMLElement).getBoundingClientRect();

afterEach(() => {
	document.body.style.paddingTop = '';
	window.scrollTo(0, 0);
});

describe('TalkCta', () => {
	it('is a labelled aside with one question, one line and one way to book', async () => {
		const screen = await render(TalkCta);
		await expect.element(screen.getByRole('complementary', { name: talk.headline })).toBeVisible();
		await expect.element(screen.getByText(talk.sub)).toBeVisible();
		const link = screen.getByRole('link', { name: talk.action.label });
		await expect.element(link).toHaveAttribute('href', '/contact');
		expect(getComputedStyle(link.element()).cursor).toBe('pointer');
	});

	it('is a short band: words left and the button right on desktops, stacked on phones', async () => {
		await page.viewport(1440, 900);
		const screen = await render(TalkCta);
		expect(box(screen, '.talk').height).toBeLessThan(450);
		expect(box(screen, '.copy').right).toBeLessThan(box(screen, '.action').left);
		await page.viewport(390, 844);
		await expect.poll(() => box(screen, '.action').top).toBeGreaterThan(box(screen, '.copy').bottom);
	});

	describe('entrance', () => {
		it('waits off screen, then plays in once scrolled to', async () => {
			document.body.style.paddingTop = '3000px';
			const screen = await render(TalkCta);
			expect(aside(screen).dataset.armed).toBe('true');
			expect(aside(screen).dataset.revealed).toBeUndefined();
			const headline = () => Number(getComputedStyle(screen.container.querySelector('.headline') as HTMLElement).opacity);
			expect(headline()).toBe(0);

			aside(screen).scrollIntoView();
			await expect.poll(() => aside(screen).dataset.revealed).toBe('true');
			await expect.poll(headline, { timeout: 3000 }).toBeGreaterThan(0.99);
		});

		it('shows straight away, with no entrance, when already on screen', async () => {
			const screen = await render(TalkCta);
			expect(aside(screen).dataset.revealed).toBe('true');
			expect(aside(screen).dataset.armed).toBeUndefined();
		});
	});

	it('asks the nav for amaranth glass', async () => {
		const screen = await render(TalkCta);
		expect(aside(screen).dataset.surface).toBe('amaranth');
	});
});
