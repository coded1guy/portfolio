import type { Role } from '#lib/intro/roles.ts';

/**
 * The landing page's title and description are what search results show for
 * the site: the name, the work and the place people search with.
 */
export const site = {
	name: 'Emmanuel Olubiyi',
	title: 'Emmanuel Olubiyi · Backend engineer in Lagos, Nigeria',
	description:
		'Emmanuel Olubiyi is a backend engineer in Lagos, Nigeria, building payment, banking and compliance systems for regulated fintech.',
	url: 'https://www.lordemmo.me'
} as const;

/** Every other page's title: the page, then the name. */
export const pageTitle = (page: string) => `${page} · ${site.name}`;

export const navLinks = [
	{ href: '/', label: 'Home' },
	{ href: '/about', label: 'About' },
	{ href: '/work', label: 'Work' },
	{ href: '/writing', label: 'Writing' },
	{ href: '/contact', label: 'Contact' }
] as const;

/** Where to find me. The email is the public one from the content pack; WhatsApp is the number on the resume. */
export const contact = {
	email: 'emmanuel.olubiyi001@gmail.com',
	/** In international form without the plus, as wa.me links need it. */
	whatsapp: '2348116604581',
	x: 'https://x.com/lord_emmo',
	xHandle: '@lord_emmo',
	linkedin: 'https://www.linkedin.com/in/emmanuel-olubiyi',
	github: 'https://github.com/coded1guy'
} as const;

export type Resume = { href?: string; file: string; label: string; navLabel: string };

/**
 * The resume PDF, in static/. Every resume button (footer, nav, phone menu)
 * shows only while `href` is set; remove it to hide them all. To update the
 * resume, replace static/resume.pdf. The build check fails if `href` is set
 * and the file is missing.
 */
export const resume: Resume = {
	href: '/resume.pdf',
	file: 'Emmanuel-Olubiyi-resume.pdf',
	label: 'Download my resume',
	navLabel: 'Resume'
};

type SectionHref = Exclude<(typeof navLinks)[number]['href'], '/'>;
export type Section = SectionHref extends `/${infer S}` ? S : never;
/** Every page in the nav except home. */
export const sections = navLinks.flatMap((link) => (link.href === '/' ? [] : [link.href.slice(1) as Section]));
/** Pages with a route of their own. */
const built: readonly Section[] = ['contact'];
/** The pages still waiting for their design: they share the [section] placeholder route. */
export const placeholders = sections.filter((section) => !built.includes(section));
/**
 * The pages search engines should list: home and every designed page. The
 * placeholders stay out (noindex) until they're built. The sitemap reads this.
 */
export const indexed = ['/', ...built.map((section) => `/${section}`)];

export const hero = {
	greeting: ['Hi,', 'I', 'am', 'Emmanuel', 'Olubiyi'],
	lead: 'I am a',
	bio: 'I’m Emmanuel Olubiyi, a backend engineer in Lagos, Nigeria, with 6+ years in software. I build payment, banking and compliance systems for regulated fintech. I’ve integrated and maintain a long list of banking, bills, card, credit and identity providers. I take on the boring parts everything depends on, and make them reliable.',
	photoAlt: 'Portrait of Emmanuel Olubiyi in a dark suit and tie',
	watch: {
		label: 'Watch who I am',
		hint: 'A short video in my own words. It only plays when you press play.'
	}
} as const;

/**
 * What the two dice read during the intro, one entry per state, landing on
 * the title that stays. There is one more state than there are roll steps
 * in the timeline.
 */
export const roleSequence: readonly Role[] = [
	['Software', 'Engineer'],
	['Systems', 'Engineer'],
	['Solution', 'Architect'],
	['Backend', 'Engineer']
];

export const video: { title: string; src?: string; captions?: string; poster?: string } = {
	title: 'Who I am · Emmanuel Olubiyi',
	src: '/video/who-i-am.mp4',
	captions: '/video/who-i-am.en.vtt',
	poster: '/video/who-i-am-poster.jpg'
};
