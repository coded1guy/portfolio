/**
 * The arithmetic behind the experience walk: on desktops the section is pinned
 * and scrolling through it moves along the rail, so scroll position and the
 * active stop map onto each other.
 */

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/**
 * How far through its pinned run a section is, from 0 to 1.
 * `top` is the section's top relative to the viewport, `height` its full height.
 */
export function progressOf(top: number, height: number, viewport: number): number {
	const run = height - viewport;
	if (run <= 0) return 0;
	return clamp(-top / run, 0, 1);
}

/** The stop a progress from 0 to 1 lands on, out of `count`. */
export function stopAt(progress: number, count: number): number {
	if (count <= 1) return 0;
	return clamp(Math.round(clamp(progress, 0, 1) * (count - 1)), 0, count - 1);
}

/** The page scroll position that puts stop `index` in view, for a section starting at `start` (document coordinates). */
export function scrollFor(index: number, count: number, start: number, height: number, viewport: number): number {
	const run = Math.max(0, height - viewport);
	if (count <= 1) return start;
	return start + (clamp(index, 0, count - 1) / (count - 1)) * run;
}

/** How far to slide the rail so the active stop sits a third of the way in, never past its start. */
export function railOffset(stopLeft: number, viewWidth: number): number {
	return Math.max(0, stopLeft - viewWidth / 3);
}

/** The stop a key press moves to along a horizontal rail, or undefined for keys the rail ignores. It stops at the ends. */
export function railKey(key: string, index: number, count: number): number | undefined {
	switch (key) {
		case 'ArrowRight':
			return Math.min(index + 1, count - 1);
		case 'ArrowLeft':
			return Math.max(index - 1, 0);
		case 'Home':
			return 0;
		case 'End':
			return count - 1;
		default:
			return undefined;
	}
}
