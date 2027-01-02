import { navLinks, placeholders } from '#lib/content/site.ts';
import type { EntryGenerator, PageLoad } from './$types';

// Placeholder pages so the nav links resolve until each section is designed.
export const entries: EntryGenerator = () => placeholders.map((section) => ({ section }));

export const load: PageLoad = ({ params }) => {
	const link = navLinks.find((l) => l.href === `/${params.section}`);
	return { label: link?.label ?? params.section, path: `/${params.section}` };
};
