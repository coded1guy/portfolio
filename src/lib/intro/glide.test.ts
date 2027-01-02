import { describe, expect, it } from 'vitest';
import { computeGlide, INTRO_SCALE } from './glide.ts';

// Roughly the desktop layout at 1440×900: the title sits in the right-hand column.
const desktop = { vw: 1440, vh: 900, left: 660, top: 160, height: 300, textWidth: 560, dieWidth: 760 };

describe('computeGlide', () => {
	it('enlarges the title to the storyboard size when there is room', () => {
		expect(computeGlide(desktop).s).toBe(Math.floor(INTRO_SCALE * 100) / 100);
	});

	it('centres the opening words on the screen', () => {
		const { x, y, s } = computeGlide(desktop);
		const centreX = desktop.left + x + (desktop.textWidth * s) / 2;
		const centreY = desktop.top + y + (desktop.height * s) / 2;
		expect(centreX).toBeCloseTo(desktop.vw / 2, 0);
		expect(centreY).toBeCloseTo(desktop.vh / 2, 0);
	});

	it('keeps the longest word on screen', () => {
		const tight = { ...desktop, vw: 1100 };
		const { x, s } = computeGlide(tight);
		const rightEdge = tight.left + x + (tight.textWidth / 2) * s + (tight.dieWidth - tight.textWidth / 2) * s;
		expect(rightEdge).toBeLessThanOrEqual(tight.vw - 16 + 0.5);
	});

	it('shrinks to fit a short screen', () => {
		const short = { ...desktop, vh: 300 };
		expect(computeGlide(short).s).toBe(Math.floor(((300 * 0.8) / desktop.height) * 100) / 100);
	});

	it('keeps the left edge on a narrow phone rather than shrinking the title', () => {
		const phone = { vw: 375, vh: 812, left: 20, top: 120, height: 200, textWidth: 210, dieWidth: 330 };
		const { x, y, s } = computeGlide(phone);
		expect(x).toBe(0);
		expect(s).toBeGreaterThanOrEqual(1);
		expect(phone.left + phone.dieWidth * s).toBeLessThanOrEqual(phone.vw - 16 + 0.5);
		expect(phone.top + y + (phone.height * s) / 2).toBeCloseTo(phone.vh / 2, 0);
	});

	it('never shrinks below half size', () => {
		expect(computeGlide({ ...desktop, vw: 200, vh: 100 }).s).toBe(0.5);
	});

	it('copes with nothing measured yet', () => {
		const glide = computeGlide({ vw: 0, vh: 0, left: 0, top: 0, height: 0, textWidth: 0, dieWidth: 0 });
		expect(Object.values(glide).every(Number.isFinite)).toBe(true);
	});

	it('rounds to hundredths of a pixel', () => {
		const { x, y, s } = computeGlide({ ...desktop, left: 660.123456 });
		for (const n of [x, y, s]) expect(Math.round(n * 100) / 100).toBe(n);
	});
});
