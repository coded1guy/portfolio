import { describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import Hero from './Hero.svelte';
import { INTRO_KEY, introSeen } from '#lib/intro/state.ts';
import { hero } from '#lib/content/site.ts';

describe('Hero', () => {
	it('renders the title, bio, location and portrait', async () => {
		const screen = await render(Hero, { onwatch: () => {} });
		await expect.element(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
		await expect.element(screen.getByText(hero.bio)).toBeVisible();
		await expect.element(screen.getByText(hero.overline)).toBeInTheDocument();
		await expect.element(screen.getByRole('img', { name: hero.photoAlt })).toBeInTheDocument();
	});

	it('hides the greeting curtain from assistive tech', async () => {
		const screen = await render(Hero, { onwatch: () => {} });
		const curtain = screen.getByTestId('intro-curtain');
		await expect.element(curtain).toHaveAttribute('aria-hidden', 'true');
		await expect.element(curtain).toHaveAttribute('inert');
		expect(curtain.element().textContent?.replace(/\s+/g, ' ').trim()).toBe(hero.greeting.join(' '));
	});

	it('starts the intro clock when it mounts', async () => {
		await render(Hero, { onwatch: () => {} });
		expect(sessionStorage.getItem(INTRO_KEY)).toBe('1');
		expect(introSeen()).toBe(false);
	});

	it('jumps to the end, with a soft fade, when the visitor interacts', async () => {
		const animate = vi.spyOn(HTMLElement.prototype, 'animate');
		await render(Hero, { onwatch: () => {} });
		await userEvent.keyboard('{Tab}');
		expect(introSeen()).toBe(true);
		expect(animate).toHaveBeenCalledWith([{ opacity: 0.4 }, { opacity: 1 }], expect.objectContaining({ duration: 280 }));
		animate.mockRestore();
	});

	it('removes the curtain once the intro is over', async () => {
		document.documentElement.dataset.intro = 'seen';
		const screen = await render(Hero, { onwatch: () => {} });
		expect(getComputedStyle(screen.getByTestId('intro-curtain').element()).display).toBe('none');
	});

	it('asks for the video when the watch button is pressed', async () => {
		const onwatch = vi.fn();
		const screen = await render(Hero, { onwatch });
		await screen.getByRole('button', { name: /Watch who I am/ }).click();
		expect(onwatch).toHaveBeenCalledOnce();
	});
});
