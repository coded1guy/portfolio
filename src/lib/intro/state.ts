import { timeline } from './timeline.ts';

/**
 * The intro plays once per visit. `<html data-intro="seen">` switches every
 * component to its final state. The tiny script in `src/app.html` sets it
 * before first paint on a repeat visit, using the same storage key.
 */
export const INTRO_KEY = 'lordemmo:intro-seen';

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
const SKIP_EVENTS = ['wheel', 'touchmove', 'keydown', 'pointerdown'] as const;

export function introSeen(doc: Document = document): boolean {
	return doc.documentElement.dataset.intro === 'seen';
}

export function markIntroSeen(doc: Document = document): void {
	doc.documentElement.dataset.intro = 'seen';
}

export interface StartIntroOptions {
	doc?: Document;
	win?: Window;
	/** Called when the visitor skips the intro, e.g. to soften the jump. */
	onSkip?: () => void;
}

/**
 * Starts the intro clock. The animations themselves are CSS and began at
 * first paint; this only decides when the intro is over: when the timeline
 * ends, or straight away if the visitor scrolls, taps or presses a key.
 * Returns a cleanup function.
 */
export function startIntro({ doc = document, win = window, onSkip }: StartIntroOptions = {}): () => void {
	if (introSeen(doc)) return () => {};

	try {
		win.sessionStorage.setItem(INTRO_KEY, '1');
	} catch {
		// Storage can be unavailable (private mode, blocked cookies); the intro just plays again.
	}

	if (win.matchMedia(REDUCED_MOTION).matches) {
		markIntroSeen(doc);
		return () => {};
	}

	const stop = () => {
		win.clearTimeout(timer);
		for (const type of SKIP_EVENTS) win.removeEventListener(type, skip);
	};
	const finish = () => {
		stop();
		markIntroSeen(doc);
	};
	const skip = () => {
		finish();
		onSkip?.();
	};

	// The CSS clock started at first paint, which is roughly when performance.now() started.
	const timer = win.setTimeout(finish, Math.max(0, timeline.done - win.performance.now()));
	for (const type of SKIP_EVENTS) win.addEventListener(type, skip, { passive: true });

	return stop;
}
