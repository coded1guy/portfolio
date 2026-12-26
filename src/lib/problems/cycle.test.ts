import { describe, expect, it } from 'vitest';
import { cycle, keyTarget } from './cycle.ts';

describe('cycle', () => {
	it('steps forwards and backwards', () => {
		expect(cycle(3, 1, 10)).toBe(4);
		expect(cycle(3, -1, 10)).toBe(2);
	});

	it('wraps at both ends', () => {
		expect(cycle(9, 1, 10)).toBe(0);
		expect(cycle(0, -1, 10)).toBe(9);
		expect(cycle(2, -13, 10)).toBe(9);
	});

	it('has nowhere to go in an empty list', () => {
		expect(cycle(0, 1, 0)).toBe(-1);
	});
});

describe('keyTarget', () => {
	it('moves with the arrow keys, wrapping', () => {
		expect(keyTarget('ArrowDown', 2, 10)).toBe(3);
		expect(keyTarget('ArrowUp', 0, 10)).toBe(9);
	});

	it('jumps to the ends with Home and End', () => {
		expect(keyTarget('Home', 6, 10)).toBe(0);
		expect(keyTarget('End', 1, 10)).toBe(9);
	});

	it('ignores every other key', () => {
		expect(keyTarget('Enter', 1, 10)).toBeUndefined();
		expect(keyTarget('ArrowLeft', 1, 10)).toBeUndefined();
	});
});
