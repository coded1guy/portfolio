/**
 * Tracks whether the person has gone quiet: no scrolling, pointer movement,
 * taps or key presses for `idleMs`. The nav steps aside while they read and
 * comes back the moment they do anything.
 */
export interface WatchIdleOptions {
	win?: Window;
	/** How long without any activity counts as idle. */
	idleMs?: number;
	onChange: (idle: boolean) => void;
}

/** Everything that counts as someone being there. Pointer events cover mouse, pen and touch. */
export const activityEvents = ['scroll', 'wheel', 'pointermove', 'pointerdown', 'keydown'] as const;

/** Calls `onChange` whenever idleness changes (it starts as not idle). Returns a cleanup function. */
export function watchIdle({ win = window, idleMs = 5000, onChange }: WatchIdleOptions): () => void {
	let idle = false;
	let last = Date.now();
	let timer: number | undefined;

	// One timer at a time: activity only moves `last`, and the timer re-arms for
	// whatever is left. Pointer moves fire constantly, so this keeps them cheap.
	const arm = (ms: number) => {
		timer = win.setTimeout(() => {
			const quiet = Date.now() - last;
			if (quiet >= idleMs) {
				idle = true;
				onChange(true);
			} else arm(idleMs - quiet);
		}, ms);
	};

	const onActivity = () => {
		last = Date.now();
		if (!idle) return;
		idle = false;
		onChange(false);
		arm(idleMs);
	};

	arm(idleMs);
	for (const type of activityEvents) win.addEventListener(type, onActivity, { passive: true });
	return () => {
		win.clearTimeout(timer);
		for (const type of activityEvents) win.removeEventListener(type, onActivity);
	};
}
