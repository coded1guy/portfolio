/**
 * The inline script in src/app.html marks a repeat visit before first paint,
 * so the intro never flashes. It has to agree with state.ts.
 */
import fs from 'node:fs';
import vm from 'node:vm';
import { describe, expect, it } from 'vitest';
import { INTRO_KEY } from './state.ts';

const html = fs.readFileSync('src/app.html', 'utf-8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1] ?? '';

function boot(sessionStorage: { getItem(key: string): string | null }) {
	const dataset: Record<string, string> = {};
	vm.runInNewContext(script, { sessionStorage, document: { documentElement: { dataset } } });
	return dataset;
}

describe('app.html boot script', () => {
	it('uses the same storage key as the intro', () => {
		expect(script).toContain(`'${INTRO_KEY}'`);
	});

	it('marks the intro as seen on a repeat visit', () => {
		expect(boot({ getItem: (key) => (key === INTRO_KEY ? '1' : null) }).intro).toBe('seen');
	});

	it('leaves a first visit alone', () => {
		expect(boot({ getItem: () => null }).intro).toBeUndefined();
	});

	it('survives storage that throws', () => {
		expect(
			boot({
				getItem: () => {
					throw new Error('blocked');
				}
			}).intro
		).toBeUndefined();
	});
});
