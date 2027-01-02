import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import Die from './Die.svelte';
import { buildDice } from '#lib/intro/roles.ts';
import { roleSequence } from '#lib/content/site.ts';

const [first] = buildDice(roleSequence);
// More titles than faces, so a face has to swap its word.
const [swapping] = buildDice([['Software'], ['Backend'], ['Integrations'], ['Systems'], ['Solution'], ['Backend']]);
if (!first || !swapping) throw new Error('no dice');

const visible = (el: Element) => getComputedStyle(el).display !== 'none' && getComputedStyle(el).visibility !== 'hidden';

describe('Die', () => {
	it('renders four faces, with the final word on the final face', async () => {
		const { container } = await render(Die, first);
		const faces = container.querySelectorAll('.face');
		expect(faces).toHaveLength(4);
		expect(faces[first.finalSlot]?.classList.contains('final')).toBe(true);
		expect(faces[first.finalSlot]?.textContent?.trim()).toBe('Backend');
	});

	it('gives a face that comes round again both words', async () => {
		const { container } = await render(Die, swapping);
		const swap = container.querySelectorAll('.face')[0];
		expect(swap?.querySelector('.text.out')?.textContent).toBe('Software');
		expect(swap?.querySelector('.text.in')?.textContent).toBe('Solution');
	});

	it('rolls once per step, offset by its lag', async () => {
		const { container } = await render(Die, { ...first, lag: 60 });
		const cube = container.querySelector<HTMLElement>('.cube');
		const rolls = cube?.style.getPropertyValue('--rolls') ?? '';
		expect(rolls.match(/die-roll/g)).toHaveLength(3);
		expect(rolls).toContain('3460ms');
		expect(getComputedStyle(cube as HTMLElement).animationName.split(', ')).toHaveLength(3);
	});

	it('shows every face of the cube during the intro', async () => {
		const { container } = await render(Die, first);
		expect([...container.querySelectorAll('.face')].every(visible)).toBe(true);
	});

	it('shows the second word of a swapping face once the intro is over', async () => {
		document.documentElement.dataset.intro = 'seen';
		const { container } = await render(Die, swapping);
		const final = container.querySelector('.face.final') as HTMLElement;
		expect(final.textContent?.trim()).toBe('Backend');
		const out = container.querySelector('.text.out');
		if (out) expect(getComputedStyle(out).visibility).toBe('hidden');
	});

	it('is plain text once the intro is over', async () => {
		document.documentElement.dataset.intro = 'seen';
		const { container } = await render(Die, first);
		const shown = [...container.querySelectorAll('.face')].filter(visible);
		expect(shown).toHaveLength(1);
		expect(shown[0]?.textContent?.trim()).toBe('Backend');
		expect(getComputedStyle(container.querySelector('.cube') as Element).animationName).toBe('none');
	});
});
