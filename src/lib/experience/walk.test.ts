import { describe, expect, it } from 'vitest';
import { progressOf, railKey, railOffset, scrollFor, stopAt } from './walk.ts';

describe('progressOf', () => {
	it('runs from 0 when the section reaches the top to 1 when its end reaches the bottom', () => {
		expect(progressOf(0, 4000, 1000)).toBe(0);
		expect(progressOf(-1500, 4000, 1000)).toBe(0.5);
		expect(progressOf(-3000, 4000, 1000)).toBe(1);
	});

	it('stays between 0 and 1 before and after', () => {
		expect(progressOf(400, 4000, 1000)).toBe(0);
		expect(progressOf(-5000, 4000, 1000)).toBe(1);
	});

	it('is 0 when the section is no taller than the screen', () => {
		expect(progressOf(-100, 800, 1000)).toBe(0);
	});
});

describe('stopAt', () => {
	it('lands on the nearest stop', () => {
		expect(stopAt(0, 7)).toBe(0);
		expect(stopAt(0.5, 7)).toBe(3);
		expect(stopAt(0.08, 7)).toBe(0);
		expect(stopAt(0.09, 7)).toBe(1);
		expect(stopAt(1, 7)).toBe(6);
	});

	it('never leaves the rail', () => {
		expect(stopAt(-1, 7)).toBe(0);
		expect(stopAt(2, 7)).toBe(6);
	});

	it('has one place to be with one stop or none', () => {
		expect(stopAt(0.7, 1)).toBe(0);
		expect(stopAt(0.7, 0)).toBe(0);
	});
});

describe('scrollFor', () => {
	it('spreads the stops evenly over the pinned run', () => {
		expect(scrollFor(0, 7, 2000, 4000, 1000)).toBe(2000);
		expect(scrollFor(3, 7, 2000, 4000, 1000)).toBe(3500);
		expect(scrollFor(6, 7, 2000, 4000, 1000)).toBe(5000);
	});

	it('is the inverse of stopAt', () => {
		for (let i = 0; i < 7; i++) {
			const y = scrollFor(i, 7, 2000, 4000, 1000);
			expect(stopAt(progressOf(2000 - y, 4000, 1000), 7)).toBe(i);
		}
	});

	it('clamps a stop off either end, and handles a section with no run', () => {
		expect(scrollFor(-2, 7, 2000, 4000, 1000)).toBe(2000);
		expect(scrollFor(9, 7, 2000, 4000, 1000)).toBe(5000);
		expect(scrollFor(4, 7, 2000, 800, 1000)).toBe(2000);
		expect(scrollFor(0, 1, 2000, 4000, 1000)).toBe(2000);
	});
});

describe('railOffset', () => {
	it('keeps the active stop a third of the way in', () => {
		expect(railOffset(980, 1440)).toBe(500);
	});

	it('never slides past the start', () => {
		expect(railOffset(80, 1440)).toBe(0);
	});
});

describe('railKey', () => {
	it('moves left and right, stopping at the ends', () => {
		expect(railKey('ArrowRight', 2, 7)).toBe(3);
		expect(railKey('ArrowLeft', 2, 7)).toBe(1);
		expect(railKey('ArrowRight', 6, 7)).toBe(6);
		expect(railKey('ArrowLeft', 0, 7)).toBe(0);
	});

	it('jumps to the first and last stop', () => {
		expect(railKey('Home', 4, 7)).toBe(0);
		expect(railKey('End', 1, 7)).toBe(6);
	});

	it('ignores other keys', () => {
		expect(railKey('Enter', 1, 7)).toBeUndefined();
	});
});
