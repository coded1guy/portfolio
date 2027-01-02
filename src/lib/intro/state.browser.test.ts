import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { INTRO_KEY, introSeen, markIntroSeen, startIntro } from './state.ts';
import { timeline } from './timeline.ts';

function reducedMotion(matches: boolean) {
	const real = window.matchMedia.bind(window);
	vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({ ...real(query), matches }) as MediaQueryList);
}

describe('intro state', () => {
	let stop: (() => void) | undefined;

	beforeEach(() => {
		vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
		vi.spyOn(performance, 'now').mockReturnValue(0);
	});

	afterEach(() => {
		stop?.();
		stop = undefined;
		vi.useRealTimers();
		vi.restoreAllMocks();
	});

	it('marks and reads the seen flag on <html>', () => {
		expect(introSeen()).toBe(false);
		markIntroSeen();
		expect(introSeen()).toBe(true);
		expect(document.documentElement.dataset.intro).toBe('seen');
	});

	it('remembers the visit for the rest of the session', () => {
		stop = startIntro();
		expect(sessionStorage.getItem(INTRO_KEY)).toBe('1');
	});

	it('ends when the timeline is done', () => {
		stop = startIntro();
		vi.advanceTimersByTime(timeline.done - 1);
		expect(introSeen()).toBe(false);
		vi.advanceTimersByTime(1);
		expect(introSeen()).toBe(true);
	});

	it('accounts for time already spent loading', () => {
		vi.mocked(performance.now).mockReturnValue(1000);
		stop = startIntro();
		vi.advanceTimersByTime(timeline.done - 1000);
		expect(introSeen()).toBe(true);
	});

	it.each(['keydown', 'wheel', 'pointerdown', 'touchmove'])('is skipped on %s', (type) => {
		const onSkip = vi.fn();
		stop = startIntro({ onSkip });
		window.dispatchEvent(new Event(type));
		expect(introSeen()).toBe(true);
		expect(onSkip).toHaveBeenCalledOnce();

		window.dispatchEvent(new Event(type));
		expect(onSkip).toHaveBeenCalledOnce();
	});

	it('stops listening when cleaned up', () => {
		const onSkip = vi.fn();
		startIntro({ onSkip })();
		window.dispatchEvent(new Event('keydown'));
		vi.advanceTimersByTime(timeline.done);
		expect(onSkip).not.toHaveBeenCalled();
		expect(introSeen()).toBe(false);
	});

	it('does nothing on a repeat visit', () => {
		markIntroSeen();
		const onSkip = vi.fn();
		stop = startIntro({ onSkip });
		window.dispatchEvent(new Event('keydown'));
		expect(onSkip).not.toHaveBeenCalled();
		expect(sessionStorage.getItem(INTRO_KEY)).toBeNull();
	});

	it('skips straight to the end for reduced motion', () => {
		reducedMotion(true);
		stop = startIntro();
		expect(introSeen()).toBe(true);
	});

	it('still plays when storage is blocked', () => {
		vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
			throw new DOMException('blocked', 'SecurityError');
		});
		stop = startIntro();
		expect(introSeen()).toBe(false);
		vi.advanceTimersByTime(timeline.done);
		expect(introSeen()).toBe(true);
	});
});
