import type { Role } from '#lib/intro/roles.ts';

export const site = {
	name: 'Emmanuel Olubiyi',
	title: 'Emmanuel Olubiyi · Backend engineer',
	description:
		'Emmanuel Olubiyi is a backend engineer in Lagos building payment, banking and compliance systems for regulated fintech.',
	url: 'https://www.lordemmo.me'
} as const;

export const navLinks = [
	{ href: '/work', label: 'Work' },
	{ href: '/writing', label: 'Writing' },
	{ href: '/about', label: 'About' },
	{ href: '/now', label: 'Now' },
	{ href: '/contact', label: 'Contact' }
] as const;

export type Section = (typeof navLinks)[number]['href'] extends `/${infer S}` ? S : never;
export const sections = navLinks.map((link) => link.href.slice(1) as Section);

export const hero = {
	greeting: ['Hi,', 'I', 'am', 'Emmanuel', 'Olubiyi'],
	lead: 'I am a',
	bio: 'I’m Emmanuel Olubiyi, a backend engineer in Lagos building payment, banking and compliance systems for regulated fintech. I’ve integrated and maintain a long list of banking, bills, card, credit and identity providers, and I like making the messy parts of money movement boring and dependable.',
	overline: 'Lagos, Nigeria · 6+ years in software',
	photoAlt: 'Portrait of Emmanuel Olubiyi in a dark suit and tie',
	watch: {
		label: 'Watch who I am',
		hint: 'A short video in my own words. It only plays when you press play.'
	}
} as const;

/**
 * What the two dice read during the intro, one entry per state. It rolls
 * through every title and lands back on the first real one. There is one
 * more state than there are roll steps in the timeline.
 */
export const roleSequence: readonly Role[] = [
	['Software', 'Engineer'],
	['Backend', 'Engineer'],
	['Integrations', 'Engineer'],
	['Systems', 'Engineer'],
	['Solution', 'Architect'],
	['Backend', 'Engineer']
];

export const video: { title: string; src?: string; captions?: string } = {
	title: 'Who I am · Emmanuel Olubiyi'
	// src: '/video/who-i-am.mp4',
	// captions: '/video/who-i-am.en.vtt'
};
