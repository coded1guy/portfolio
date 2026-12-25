import { defineParams } from '@sveltejs/kit/params';
import { sections, type Section } from '#lib/content/site.ts';

export const params = defineParams({
	/** The placeholder section pages: work, writing, about, now, contact. */
	section: (param) => (sections as readonly string[]).includes(param) ? (param as Section) : undefined
});
