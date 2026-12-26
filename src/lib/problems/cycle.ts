/** Moves `index` by `delta` through a list of `length` items, wrapping at both ends. */
export function cycle(index: number, delta: number, length: number): number {
	if (length <= 0) return -1;
	return (((index + delta) % length) + length) % length;
}

/** The index a key press moves to in a vertical list, or undefined for keys the list ignores. */
export function keyTarget(key: string, index: number, length: number): number | undefined {
	switch (key) {
		case 'ArrowDown':
			return cycle(index, 1, length);
		case 'ArrowUp':
			return cycle(index, -1, length);
		case 'Home':
			return 0;
		case 'End':
			return length - 1;
		default:
			return undefined;
	}
}
