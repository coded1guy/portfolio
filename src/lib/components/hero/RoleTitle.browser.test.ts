import { describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import RoleTitle from './RoleTitle.svelte';
import { roleSequence } from '#lib/content/site.ts';

const props = { name: 'Emmanuel Olubiyi', lead: 'I am a', sequence: roleSequence };

describe('RoleTitle', () => {
	it('reads as one sentence to screen readers, without the tumbling words', async () => {
		const screen = await render(RoleTitle, props);
		const heading = screen.getByRole('heading', { level: 1 });
		await expect.element(heading).toHaveAccessibleName(/Hi, I am Emmanuel Olubiyi\.\s+I am a\s*Backend Engineer/);
		expect(screen.container.querySelector('.dice')?.getAttribute('aria-hidden')).toBe('true');
	});

	it('measures the glide into the centre during the intro', async () => {
		await page.viewport(1280, 800);
		const { container } = await render(RoleTitle, props);
		const title = container.querySelector<HTMLElement>('h1') as HTMLElement;
		await expect.poll(() => title.style.getPropertyValue('--glide-y')).not.toBe('0px');
		expect(Number(title.style.getPropertyValue('--glide-s'))).toBeGreaterThan(1);
	});

	it('measures again when the window is resized', async () => {
		await page.viewport(1280, 800);
		const { container } = await render(RoleTitle, props);
		const title = container.querySelector<HTMLElement>('h1') as HTMLElement;
		await expect.poll(() => title.style.getPropertyValue('--glide-y')).not.toBe('0px');
		const before = title.style.getPropertyValue('--glide-y');
		await page.viewport(1280, 600);
		await expect.poll(() => title.style.getPropertyValue('--glide-y')).not.toBe(before);
	});

	it('does not measure while hidden', async () => {
		const hidden = document.createElement('div');
		hidden.style.display = 'none';
		document.body.append(hidden);
		const { container } = await render(RoleTitle, { props, target: hidden });
		expect(container.querySelector('h1')?.style.getPropertyValue('--glide-s')).toBe('1');
		hidden.remove();
	});

	it('stays put once the intro is over', async () => {
		document.documentElement.dataset.intro = 'seen';
		const { container } = await render(RoleTitle, props);
		const title = container.querySelector<HTMLElement>('h1') as HTMLElement;
		expect(title.style.getPropertyValue('--glide-y')).toBe('0px');
		expect(title.style.getPropertyValue('--glide-s')).toBe('1');
		expect(getComputedStyle(title).transform).toBe('none');
	});
});
