import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { watchScroll, type ScrollState } from './scroll.ts';

/** Just enough of a window: a scroll position, scroll events and timers. */
class FakeWindow extends EventTarget {
	scrollY = 0;
	setTimeout = (fn: () => void, ms: number) => globalThis.setTimeout(fn, ms) as unknown as number;
	clearTimeout = (id?: number) => globalThis.clearTimeout(id);

	scrollTo(y: number) {
		this.scrollY = y;
		this.dispatchEvent(new Event('scroll'));
	}
}

describe('watchScroll', () => {
	let win: FakeWindow;
	let states: ScrollState[];
	let stop: () => void;

	const start = (options: { settleMs?: number; topPx?: number } = {}) => {
		stop = watchScroll({ win: win as unknown as Window, onChange: (state) => states.push(state), ...options });
	};

	beforeEach(() => {
		vi.useFakeTimers();
		win = new FakeWindow();
		states = [];
	});

	afterEach(() => {
		stop?.();
		vi.useRealTimers();
	});

	it('reports the starting state straight away', () => {
		win.scrollY = 400;
		start();
		expect(states).toEqual([{ scrolling: false, atTop: false }]);
	});

	it('is scrolling while scroll events keep coming, and settles after they stop', () => {
		start({ settleMs: 180 });
		win.scrollTo(100);
		expect(states.at(-1)).toEqual({ scrolling: true, atTop: false });

		vi.advanceTimersByTime(150);
		win.scrollTo(200);
		vi.advanceTimersByTime(150);
		expect(states.at(-1)?.scrolling).toBe(true);

		vi.advanceTimersByTime(30);
		expect(states.at(-1)).toEqual({ scrolling: false, atTop: false });
	});

	it('only reports changes', () => {
		start();
		for (let y = 10; y < 100; y += 10) win.scrollTo(y);
		expect(states).toHaveLength(2);
	});

	it('knows when the page is back at the top', () => {
		start({ topPx: 8 });
		win.scrollTo(300);
		win.scrollTo(6);
		vi.runAllTimers();
		expect(states.at(-1)).toEqual({ scrolling: false, atTop: true });
	});

	it('stops listening when cleaned up', () => {
		start();
		stop();
		win.scrollTo(500);
		vi.runAllTimers();
		expect(states).toHaveLength(1);
	});
});
