import { describe, expect, it } from 'vitest';
import { lastAnimationEnd, rollEnd, rolls, timeline as t } from './timeline.ts';
import { hero, navLinks, resume, roleSequence } from '#lib/content/site.ts';

describe('timeline', () => {
	// The logo, every link and the resume pill (when there is a resume) fade in.
	const counts = { greetingWords: hero.greeting.length, navItems: navLinks.length + 1 + (resume.href ? 1 : 0) };

	it('is not over before the last animation has finished', () => {
		expect(t.done).toBeGreaterThanOrEqual(lastAnimationEnd(counts));
	});

	it('takes its time, but settles within about nine seconds', () => {
		expect(t.done).toBeLessThanOrEqual(9000);
		expect(lastAnimationEnd(counts)).toBeGreaterThanOrEqual(7000);
	});

	it('rests on every title long enough to read it', () => {
		expect(t.roll.hold).toBeGreaterThanOrEqual(250);
		// The opening title shows through the lifting curtain, then rests once it is gone.
		expect(t.roll.start - (t.curtainOut.start + t.curtainOut.duration)).toBeGreaterThanOrEqual(250);
		// The final title settles before it glides away.
		expect(t.glide.start - (rollEnd(t.roll.steps.length) + t.roll.lag)).toBeGreaterThanOrEqual(100);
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
	it('starts each roll a hold after the one before ends', () => {
		expect(rolls().map((roll) => roll.start)).toEqual([3400, 4220, 5080]);
		expect(rolls().map((roll) => roll.duration)).toEqual([...t.roll.steps]);
	});

	it('accepts another roll', () => {
		expect(rolls({ start: 100, steps: [10, 20], hold: 5 })).toEqual([
			{ start: 100, duration: 10 },
			{ start: 115, duration: 20 }
		]);
	});
});

describe('rollEnd', () => {
	it('is the start time before any roll', () => {
		expect(rollEnd(0)).toBe(t.roll.start);
	});

	it('adds up the finished rolls', () => {
		expect(rollEnd(1)).toBe(3400 + 420);
		expect(rollEnd(2)).toBe(3400 + 420 + 400 + 460);
		expect(rollEnd(t.roll.steps.length)).toBe(5640);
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
