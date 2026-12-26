/**
 * Which page surface sits under the nav, so its glass can take that tint.
 * Sections opt in with a `data-surface` attribute (for example "muted").
 */
export interface Surface {
	getBoundingClientRect(): { top: number; bottom: number };
	dataset: { surface?: string };
}

/** The surface of the first element that spans `y` (a distance from the top of the viewport), if any. */
export function surfaceAt(elements: Iterable<Surface>, y: number): string | undefined {
	for (const element of elements) {
		const { top, bottom } = element.getBoundingClientRect();
		if (top <= y && bottom > y) return element.dataset.surface;
	}
	return undefined;
}
