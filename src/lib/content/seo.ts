/**
 * What search engines and link previews read beyond each page's title and
 * description (see “Search and sharing” in the README).
 */

/** A link-preview card: the picture WhatsApp, LinkedIn, X and Slack show for a shared link. */
export type ShareImage = { src: string; width: number; height: number; alt: string };

/**
 * The cards, in static/og/. `npm run seo:images` makes them from the site's own
 * fonts, colours, portrait and copy: run it again after changing any of those.
 */
export const shareImages = {
	home: {
		src: '/og/home.jpg',
		width: 1200,
		height: 630,
		alt: 'Portrait of Emmanuel Olubiyi beside the words Backend Engineer: payment, banking and compliance systems for regulated fintech, in Lagos, Nigeria.'
	},
	contact: {
		src: '/og/contact.jpg',
		width: 1200,
		height: 630,
		alt: 'Let’s talk: WhatsApp, email or X. Emmanuel Olubiyi, backend engineer in Lagos, Nigeria.'
	}
} as const satisfies Record<string, ShareImage>;

/**
 * Who the site is about, for search engines (schema.org's Person). The name,
 * description and profiles come from site.ts; the skills section's hands-on
 * names follow `knowsAbout`.
 */
export const person = {
	/** The brand name: the domain, and the name people may search for. */
	alternateName: 'lordemmo',
	jobTitle: 'Backend engineer',
	locality: 'Lagos',
	/** ISO country code. */
	country: 'NG',
	knowsAbout: ['Backend engineering', 'Payment systems', 'Banking systems', 'Compliance systems', 'Fintech', 'System design']
} as const;
