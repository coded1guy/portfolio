/** The storyboard shows the title at 148px while centred and 128px in its column. */
export const INTRO_SCALE = 148 / 128;

export interface GlideInput {
	/** Viewport size. */
	vw: number;
	vh: number;
	/** The title's final position and height, in viewport coordinates, without any transform. */
	left: number;
	top: number;
	height: number;
	/** Width of the opening words ("I am a", "Software", "Engineer"): these get centred. */
	textWidth: number;
	/** Width of a die, which fits the longest word. */
	dieWidth: number;
	/** Space to keep clear at the screen edges. */
	margin?: number;
}

export interface Glide {
	x: number;
	y: number;
	s: number;
}

/**
 * The transform (origin top-left) that moves the title from its column to
 * the centre of the screen. The intro animates from this back to none.
 *
 * The opening words are centred. If that would push the longest word off a
 * narrow screen, the title keeps its left edge instead and is only centred
 * vertically, so it never has to shrink below its final size.
 */
export function computeGlide({ vw, vh, left, top, height, textWidth, dieWidth, margin = 16 }: GlideInput): Glide {
	const fitHeight = (vh * 0.8) / Math.max(height, 1);
	const overhang = Math.max(dieWidth - textWidth / 2, 1);
	const centred = Math.min(INTRO_SCALE, (vw / 2 - margin) / overhang, fitHeight);

	// Round the scale down (never past the space available), then place the title for that scale.
	const floor = (n: number) => Math.floor(n * 100) / 100;
	const round = (n: number) => Math.round(n * 100) / 100;

	if (centred >= 1) {
		const s = floor(centred);
		return { x: round(vw / 2 - (textWidth * s) / 2 - left), y: round(vh / 2 - (height * s) / 2 - top), s };
	}

	const s = Math.max(floor(Math.min(INTRO_SCALE, (vw - left - margin) / Math.max(dieWidth, 1), fitHeight)), 0.5);
	return { x: 0, y: round(vh / 2 - (height * s) / 2 - top), s };
}
