/**
 * The rolling title is two dice, one per word. Each die is a cube with four
 * faces around its horizontal axis, and every roll is a quarter turn. A
 * sequence longer than four states reuses faces, so a face may need to swap
 * its text while it is turned away from the viewer.
 */

/** One state of the title, one word per die: `['Backend', 'Engineer']`. */
export type Role = readonly string[];

export interface Face {
	/** The text this face shows first. */
	text: string;
	/** If it comes round again with a new word: the word, and after how many rolls it swaps (while at the back). */
	swap?: { text: string; afterRoll: number };
}

export interface DieSpec {
	faces: Face[];
	/** The face that ends up at the front. */
	finalSlot: number;
	/** The word that ends up at the front. */
	finalText: string;
}

export const FACES = 4;

/** Works out the faces of each die so that rolling through `sequence` reads correctly. */
export function buildDice(sequence: readonly Role[]): DieSpec[] {
	const first = sequence[0];
	if (!first) throw new Error('The role sequence is empty');
	if (sequence.some((role) => role.length !== first.length)) {
		throw new Error('Every role needs the same number of words');
	}

	const last = sequence.length - 1;
	return first.map((_, die) => {
		const faces: (Face | undefined)[] = [];

		sequence.forEach((role, state) => {
			const slot = state % FACES;
			const text = role[die] as string;
			const face = faces[slot];

			if (!face) {
				faces[slot] = { text };
			} else if ((face.swap?.text ?? face.text) !== text) {
				if (face.swap) throw new Error(`Face ${slot} of die ${die} would need to swap its text twice`);
				// Two rolls after it was last shown, the face is at the back.
				face.swap = { text, afterRoll: state - FACES + 2 };
			}
		});

		return {
			faces: Array.from({ length: FACES }, (_, slot) => faces[slot] ?? { text: '' }),
			finalSlot: last % FACES,
			finalText: sequence[last]?.[die] as string
		};
	});
}
