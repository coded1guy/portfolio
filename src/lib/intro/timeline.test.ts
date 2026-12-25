import { describe, expect, it } from 'vitest';
import { lastAnimationEnd, rollEnd, rolls, timeline as t } from './timeline.ts';
import { hero, navLinks, roleSequence } from '#lib/content/site.ts';

describe('timeline', () => {
	// The logo plus every link fades in.
	const counts = { greetingWords: hero.greeting.length, navItems: navLinks.length + 1 };

	it('is not over before the last animation has finished', () => {
		expect(t.done).toBeGreaterThanOrEqual(lastAnimationEnd(counts));
	});

	it('settles within the storyboard budget of about five seconds', () => {
		expect(t.done).toBeLessThanOrEqual(5200);
		expect(lastAnimationEnd(counts)).toBeGreaterThanOrEqual(4000);
	});

	it('has one more role than roll steps', () => {
		expect(roleSequence).toHaveLength(t.roll.steps.length + 1);
	});

	it('plays the storyboard frames in order', () => {
		const lastWordIn = t.greeting.start + (hero.greeting.length - 1) * t.greeting.stagger + t.greeting.duration;
		expect(t.greetingOut.start).toBeGreaterThanOrEqual(lastWordIn);
		expect(t.curtainOut.start).toBeGreaterThanOrEqual(t.greetingOut.start + t.greetingOut.duration);
		expect(t.roll.start).toBeGreaterThanOrEqual(t.curtainOut.start + t.curtainOut.duration);
		expect(t.glide.start).toBeGreaterThanOrEqual(rollEnd(t.roll.steps.length));
		expect(t.bio.start).toBeGreaterThan(t.glide.start);
		expect(t.portrait.start).toBeGreaterThan(t.bio.start);
		expect(t.watch.start).toBeGreaterThan(t.portrait.start);
		expect(t.nav.start).toBeGreaterThan(t.watch.start);
	});

	it('slows the dice down as they settle', () => {
		const steps = [...t.roll.steps];
		expect(steps).toEqual([...steps].sort((a, b) => a - b));
	});
});

describe('rolls', () => {
	it('starts each roll when the one before ends', () => {
		expect(rolls().map((roll) => roll.start)).toEqual([2400, 2570, 2760, 2980, 3240]);
		expect(rolls().map((roll) => roll.duration)).toEqual([...t.roll.steps]);
	});

	it('accepts another roll', () => {
		expect(rolls({ start: 100, steps: [10, 20] })).toEqual([
			{ start: 100, duration: 10 },
			{ start: 110, duration: 20 }
		]);
	});
});

describe('rollEnd', () => {
	it('is the start time before any roll', () => {
		expect(rollEnd(0)).toBe(t.roll.start);
	});

	it('adds up the finished rolls', () => {
		expect(rollEnd(2)).toBe(2400 + 170 + 190);
		expect(rollEnd(t.roll.steps.length)).toBe(3600);
	});
});

describe('lastAnimationEnd', () => {
	it('grows with the number of staggered items', () => {
		const few = lastAnimationEnd({ greetingWords: 1, navItems: 1 });
		const many = lastAnimationEnd({ greetingWords: 1, navItems: 40 });
		expect(many).toBe(t.nav.start + 39 * t.nav.stagger + t.nav.duration);
		expect(many).toBeGreaterThan(few);
	});
});
