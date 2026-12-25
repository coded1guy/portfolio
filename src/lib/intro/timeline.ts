/**
 * The landing intro, in milliseconds from first paint.
 *
 * This is the single source of truth for the choreography: components turn
 * these numbers into CSS custom properties and the CSS animations read them.
 * Storyboard: Penpot › Iterations › "R3 · F1" to "R3 · F7".
 */
export const timeline = {
	/** "Hi, I am Emmanuel Olubiyi" reveals word by word. */
	greeting: { start: 0, stagger: 140, duration: 650 },
	/** The greeting holds, then fades away. */
	greetingOut: { start: 1500, duration: 300 },
	/** The curtain lifts on "I am a Software Engineer", centred on screen. */
	curtainOut: { start: 1800, duration: 450 },
	/** The dice roll a quarter turn per step, slowing down as they settle. The second die lags a beat. */
	roll: { start: 2400, steps: [170, 190, 220, 260, 360], lag: 60 },
	/** The title glides into its column. */
	glide: { start: 3600, duration: 650 },
	/** The bio drops in, then the location line fades up. */
	bio: { start: 3700, duration: 700 },
	overline: { start: 3950, duration: 500 },
	/** The photo slides in from the left, then the watch button rises. */
	portrait: { start: 4100, duration: 800 },
	watch: { start: 4300, duration: 550 },
	/** The logo and links fade down one after another. */
	nav: { start: 4500, duration: 450, stagger: 40 },
	/** Everything has settled. */
	done: 5150
} as const;

export type Timeline = typeof timeline;

/** The shape of a roll, for working with other timings (e.g. in tests). */
export interface Roll {
	start: number;
	steps: readonly number[];
}

/** Each roll's start time and duration. */
export function rolls(roll: Roll = timeline.roll): { start: number; duration: number }[] {
	let at = roll.start;
	return roll.steps.map((duration) => {
		const start = at;
		at += duration;
		return { start, duration };
	});
}

/** When the first `count` rolls have finished (0 means "before the first roll"). */
export function rollEnd(count: number, roll: Roll = timeline.roll): number {
	return roll.steps.slice(0, count).reduce<number>((at, step) => at + step, roll.start);
}

/** The moment the last animation finishes, given how many words and nav items stagger in. */
export function lastAnimationEnd(
	{ greetingWords, navItems }: { greetingWords: number; navItems: number },
	t: Timeline = timeline
): number {
	const ends = [
		t.greeting.start + (greetingWords - 1) * t.greeting.stagger + t.greeting.duration,
		t.greetingOut.start + t.greetingOut.duration,
		t.curtainOut.start + t.curtainOut.duration,
		rollEnd(t.roll.steps.length, t.roll) + t.roll.lag,
		t.glide.start + t.glide.duration,
		t.bio.start + t.bio.duration,
		t.overline.start + t.overline.duration,
		t.portrait.start + t.portrait.duration,
		t.watch.start + t.watch.duration,
		t.nav.start + (navItems - 1) * t.nav.stagger + t.nav.duration
	];
	return Math.max(...ends);
}
