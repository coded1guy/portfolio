/**
 * The landing intro, in milliseconds from first paint.
 *
 * This is the single source of truth for the choreography: components turn
 * these numbers into CSS custom properties and the CSS animations read them.
 * Storyboard: Penpot › Iterations › "R3 · F1" to "R3 · F7".
 */
export const timeline = {
	/** "Hi, I am Emmanuel Olubiyi" reveals word by word. */
	greeting: { start: 0, stagger: 200, duration: 800 },
	/** The greeting holds long enough to read, then fades away. */
	greetingOut: { start: 2200, duration: 400 },
	/** The curtain lifts on "I am a Software Engineer", centred on screen. */
	curtainOut: { start: 2600, duration: 550 },
	/**
	 * The dice roll a quarter turn per step, slowing down as they settle, and
	 * rest on each title for `hold` so it can be read. The second die lags a beat.
	 */
	roll: { start: 3400, steps: [420, 460, 560], hold: 400, lag: 70 },
	/** The title glides into its column. */
	glide: { start: 5900, duration: 750 },
	/** The bio drops in. */
	bio: { start: 6000, duration: 800 },
	/** The photo slides in from the left, then the watch button rises. */
	portrait: { start: 6300, duration: 900 },
	watch: { start: 6550, duration: 600 },
	/** The logo and links fade down one after another. */
	nav: { start: 6750, duration: 500, stagger: 50 },
	/** Everything has settled. */
	done: 7600
} as const;

export type Timeline = typeof timeline;

/** The shape of a roll, for working with other timings (e.g. in tests). */
export interface Roll {
	start: number;
	steps: readonly number[];
	/** Pause between rolls. */
	hold: number;
}

/** Each roll's start time and duration. */
export function rolls(roll: Roll = timeline.roll): { start: number; duration: number }[] {
	let at = roll.start;
	return roll.steps.map((duration) => {
		const start = at;
		at += duration + roll.hold;
		return { start, duration };
	});
}

/** When the first `count` rolls have finished (0 means "before the first roll"). */
export function rollEnd(count: number, roll: Roll = timeline.roll): number {
	const last = rolls(roll)[count - 1];
	return last ? last.start + last.duration : roll.start;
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
		t.portrait.start + t.portrait.duration,
		t.watch.start + t.watch.duration,
		t.nav.start + (navItems - 1) * t.nav.stagger + t.nav.duration
	];
	return Math.max(...ends);
}
