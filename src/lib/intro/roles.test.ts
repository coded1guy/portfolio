import { describe, expect, it } from 'vitest';
import { buildDice, FACES, type DieSpec, type Role } from './roles.ts';
import { roleSequence } from '#lib/content/site.ts';

/** What a die shows after `rolls` quarter turns. */
function frontText(die: DieSpec, rolls: number): string {
	const face = die.faces[rolls % FACES];
	if (!face) throw new Error('missing face');
	return face.swap && rolls >= face.swap.afterRoll ? face.swap.text : face.text;
}

describe('buildDice', () => {
	const dice = buildDice(roleSequence);

	it('makes one die per word', () => {
		expect(dice).toHaveLength(2);
		for (const die of dice) expect(die.faces).toHaveLength(FACES);
	});

	it('reads every role of the sequence in turn', () => {
		roleSequence.forEach((role, rolls) => {
			expect(dice.map((die) => frontText(die, rolls))).toEqual(role);
		});
	});

	it('lands on the last role', () => {
		const last = roleSequence.at(-1) as Role;
		expect(dice.map((die) => die.finalText)).toEqual(last);
		for (const die of dice) expect(frontText(die, roleSequence.length - 1)).toBe(die.finalText);
	});

	it('only swaps a word while its face is at the back, out of sight', () => {
		for (const die of dice) {
			die.faces.forEach((face, slot) => {
				if (!face.swap) return;
				const front = face.swap.afterRoll % FACES;
				expect((slot - front + FACES) % FACES).toBe(2);
			});
		}
	});

	it('swaps "Software" for "Solution" and "Engineer" for "Architect"', () => {
		expect(dice[0]?.faces[0]).toEqual({ text: 'Software', swap: { text: 'Solution', afterRoll: 2 } });
		expect(dice[1]?.faces[0]).toEqual({ text: 'Engineer', swap: { text: 'Architect', afterRoll: 2 } });
	});

	it('leaves unused faces blank', () => {
		const [die] = buildDice([['A'], ['B']]);
		expect(die?.faces.map((face) => face.text)).toEqual(['A', 'B', '', '']);
		expect(die?.finalSlot).toBe(1);
	});

	it('rejects an empty sequence', () => {
		expect(() => buildDice([])).toThrow(/empty/);
	});

	it('rejects roles with different numbers of words', () => {
		expect(() => buildDice([['A', 'B'], ['C']])).toThrow(/same number of words/);
	});

	it('rejects a face that would have to swap twice', () => {
		const nine = 'ABCDEFGHI'.split('').map((word) => [word]);
		expect(() => buildDice(nine)).toThrow(/swap its text twice/);
	});
});
