/**
 * Tracks whether the page is scrolling and whether it is at the top, for the
 * nav: hidden while the page moves, back (on glass) once it stops.
 */
export interface ScrollState {
	/** The page moved within the last `settleMs`. */
	scrolling: boolean;
	/** The page is at (or within a few pixels of) the top. */
	atTop: boolean;
}

export interface WatchScrollOptions {
	win?: Window;
	/** How long without a scroll event counts as "stopped". */
	settleMs?: number;
	/** How close to the top still counts as the top. */
	topPx?: number;
	onChange: (state: ScrollState) => void;
}

/** Calls `onChange` now and whenever the state changes. Returns a cleanup function. */
export function watchScroll({ win = window, settleMs = 180, topPx = 8, onChange }: WatchScrollOptions): () => void {
	let state: ScrollState = { scrolling: false, atTop: win.scrollY <= topPx };
	let timer: number | undefined;

	const set = (next: ScrollState) => {
		if (next.scrolling === state.scrolling && next.atTop === state.atTop) return;
		state = next;
		onChange(state);
	};

	const onScroll = () => {
		set({ scrolling: true, atTop: win.scrollY <= topPx });
		win.clearTimeout(timer);
		timer = win.setTimeout(() => set({ scrolling: false, atTop: win.scrollY <= topPx }), settleMs);
	};

	onChange(state);
	win.addEventListener('scroll', onScroll, { passive: true });
	return () => {
		win.clearTimeout(timer);
		win.removeEventListener('scroll', onScroll);
	};
}
