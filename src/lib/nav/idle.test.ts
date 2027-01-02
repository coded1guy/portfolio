import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { activityEvents, watchIdle } from './idle.ts';

/** Just enough of a window: events and timers. */
class FakeWindow extends EventTarget {
	setTimeout = (fn: () => void, ms: number) => globalThis.setTimeout(fn, ms) as unknown as number;
	clearTimeout = (id?: number) => globalThis.clearTimeout(id);

	act(type: string = 'pointermove') {
		this.dispatchEvent(new Event(type));
	}
}

describe('watchIdle', () => {
	let win: FakeWindow;
	let changes: boolean[];
	let stop: () => void;

	const start = (idleMs = 5000) => {
		stop = watchIdle({ win: win as unknown as Window, idleMs, onChange: (idle) => changes.push(idle) });
	};

	beforeEach(() => {
		vi.useFakeTimers();
		win = new FakeWindow();
		changes = [];
	});

	afterEach(() => {
		stop?.();
		vi.useRealTimers();
	});

	it('goes idle after the quiet period, and not before', () => {
		start(5000);
		vi.advanceTimersByTime(4999);
		expect(changes).toEqual([]);
		vi.advanceTimersByTime(1);
		expect(changes).toEqual([true]);
	});

	it('restarts the countdown on any activity', () => {
		start(5000);
		vi.advanceTimersByTime(4000);
		win.act('scroll');
		vi.advanceTimersByTime(4000);
		expect(changes).toEqual([]);
		vi.advanceTimersByTime(1000);
		expect(changes).toEqual([true]);
	});

	it('wakes up on activity and can go idle again', () => {
		start(5000);
		vi.advanceTimersByTime(5000);
		win.act('pointerdown');
		expect(changes).toEqual([true, false]);
		vi.advanceTimersByTime(5000);
		expect(changes).toEqual([true, false, true]);
	});

	it('counts scrolling, wheels, pointers and keys as activity', () => {
		expect(activityEvents).toEqual(['scroll', 'wheel', 'pointermove', 'pointerdown', 'keydown']);
		start(5000);
		for (const type of activityEvents) {
			vi.advanceTimersByTime(5000);
			win.act(type);
		}
		expect(changes).toEqual(activityEvents.flatMap(() => [true, false]));
	});

	it('keeps a single timer however often the pointer moves', () => {
		start(5000);
		const before = vi.getTimerCount();
		for (let i = 0; i < 100; i++) {
			vi.advanceTimersByTime(10);
			win.act();
		}
		expect(vi.getTimerCount()).toBe(before);
	});

	it('stops listening when cleaned up', () => {
		start(5000);
		stop();
		vi.advanceTimersByTime(10_000);
		win.act();
		expect(changes).toEqual([]);
	});
});
