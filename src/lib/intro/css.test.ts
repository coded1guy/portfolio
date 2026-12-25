import { describe, expect, it } from 'vitest';
import { msVars } from './css.ts';

describe('msVars', () => {
	it('turns a record of milliseconds into custom properties', () => {
		expect(msVars({ 't-glide': 3600, 'd-glide': 650 })).toBe('--t-glide: 3600ms; --d-glide: 650ms');
	});

	it('returns an empty string for no variables', () => {
		expect(msVars({})).toBe('');
	});
});
