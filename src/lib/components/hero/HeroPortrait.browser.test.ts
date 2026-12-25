import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import HeroPortrait from './HeroPortrait.svelte';

const props = { alt: 'Portrait of Emmanuel', watch: { label: 'Watch who I am', hint: 'Only plays when you press play.' } };

describe('HeroPortrait', () => {
	it('serves AVIF and WebP at three widths, with a JPEG fallback', async () => {
		const { container } = await render(HeroPortrait, { ...props, onwatch: () => {} });
		const sources = [...container.querySelectorAll('source')];
		expect(sources.map((s) => s.type)).toEqual(['image/avif', 'image/webp']);
		for (const source of sources) {
			expect(source.srcset).toMatch(/480w.*720w.*960w/);
			expect(source.sizes).toContain('min-width: 1024px');
		}
		const img = container.querySelector('img') as HTMLImageElement;
		expect(img.getAttribute('src')).toMatch(/\.jpg$/);
	});

	it('reserves its space and describes the photo', async () => {
		const screen = await render(HeroPortrait, { ...props, onwatch: () => {} });
		const img = screen.getByRole('img', { name: props.alt });
		await expect.element(img).toHaveAttribute('width', '480');
		await expect.element(img).toHaveAttribute('height', '560');
	});

	it('accepts layout classes from its parent', async () => {
		const { container } = await render(HeroPortrait, { ...props, onwatch: () => {}, class: 'lg:order-1' });
		expect(container.firstElementChild?.classList.contains('lg:order-1')).toBe(true);
	});

	it('opens the video only when the button is pressed', async () => {
		const onwatch = vi.fn();
		const screen = await render(HeroPortrait, { ...props, onwatch });
		expect(onwatch).not.toHaveBeenCalled();
		const button = screen.getByRole('button', { name: /Watch who I am/ });
		await expect.element(button).toHaveAttribute('aria-haspopup', 'dialog');
		await button.click();
		expect(onwatch).toHaveBeenCalledOnce();
	});
});
