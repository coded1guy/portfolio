import { contact } from '#lib/content/site.ts';

/** The footer on every page (Penpot: Pages › 10 · Footer). */
export const footer = {
	where: 'Backend engineer in Lagos, Nigeria.',
	resume: {
		overline: 'Resume',
		title: 'Take my resume with you.',
		line: 'My roles, skills and results, ready to share with your team.',
		format: 'PDF'
	},
	headings: { pages: 'Pages', sections: 'On this page', sectionsElsewhere: 'On the home page', find: 'Find me' },
	/** The landing page's sections, by their ids. */
	sections: [
		{ href: '/#problems', label: 'Problems' },
		{ href: '/#services', label: 'Services' },
		{ href: '/#experience', label: 'Experience' },
		{ href: '/#skills', label: 'Skills' }
	],
	find: [
		{ href: `mailto:${contact.email}`, label: 'Email', external: false },
		{ href: contact.linkedin, label: 'LinkedIn', external: true },
		{ href: contact.github, label: 'GitHub', external: true }
	],
	newTab: '(opens in a new tab)',
	top: 'Back to top',
	signature: 'Emmanuel Olubiyi'
} as const;

export const copyright = (year: number, name: string) => `© ${year} ${name}. All rights reserved.`;
