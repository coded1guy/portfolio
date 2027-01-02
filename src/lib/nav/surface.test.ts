import { describe, expect, it } from 'vitest';
import { surfaceAt, type Surface } from './surface.ts';

const el = (top: number, bottom: number, surface?: string): Surface => ({
	getBoundingClientRect: () => ({ top, bottom }),
	dataset: surface ? { surface } : {}
});

describe('surfaceAt', () => {
	const page = [el(-900, 0, 'hero'), el(0, 900, 'muted'), el(900, 1800, 'brand')];

	it('finds the section that spans the line', () => {
		expect(surfaceAt(page, 44)).toBe('muted');
		expect(surfaceAt(page, 950)).toBe('brand');
	});

	it('counts a top edge as inside and a bottom edge as outside', () => {
		expect(surfaceAt(page, 0)).toBe('muted');
		expect(surfaceAt(page, 1800)).toBeUndefined();
	});

	it('has no surface over plain page', () => {
		expect(surfaceAt([], 44)).toBeUndefined();
		expect(surfaceAt([el(0, 100)], 44)).toBeUndefined();
	});
});
