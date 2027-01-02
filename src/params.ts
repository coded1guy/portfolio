import { defineParams } from '@sveltejs/kit/params';
import { placeholders, type Section } from '#lib/content/site.ts';

export const params = defineParams({
	/** The placeholder pages: about, work and writing. */
	section: (param) => (placeholders as readonly string[]).includes(param) ? (param as Section) : undefined
});
