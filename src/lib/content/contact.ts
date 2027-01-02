import { contact } from '#lib/content/site.ts';

/**
 * The contact page (Penpot: Pages › 12 · Contact page). Conversations first:
 * for now every enquiry goes to WhatsApp, email or X. A booking flow comes
 * later, once pricing is drafted from these conversations.
 */
export const contactPage = {
	title: 'Contact',
	/** For search results and link previews, so it names who you'd be talking to. */
	description: 'Talk to Emmanuel Olubiyi, a backend engineer in Lagos, Nigeria, about what you’re building: on WhatsApp, by email or on X.',
	overline: 'Contact',
	headline: 'Let’s talk.',
	prompts: {
		title: 'What to tell me',
		items: ['What you’re building, and who it’s for', 'What’s not working, or what you need built', 'When you need it', 'Your budget, if you have one in mind']
	},
	channelsLabel: 'Ways to reach me',
	callNote: 'Rather talk it through? Ask for a call in your message.',
	newTab: '(opens in a new tab)'
} as const;

/** The message WhatsApp and email open with: what to tell me, as lines to fill in. */
export const opener = [
	'Hi Emmanuel, I found you on lordemmo.me.',
	'',
	'What we’re building, and who it’s for:',
	'What’s not working, or what we need built:',
	'When we need it:',
	'Budget, if we have one in mind:'
] as const;

export const emailSubject = 'Let’s talk';

/** The three ways to reach me, in the page's order. X opens my profile, where the Message button is. */
export const channels = [
	{
		name: 'WhatsApp',
		what: 'Chat with me, your message ready to send',
		href: `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(opener.join('\n'))}`,
		external: true
	},
	{
		name: 'Email',
		what: contact.email,
		// Mail apps expect CRLF line breaks in a mailto body.
		href: `mailto:${contact.email}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(opener.join('\r\n'))}`,
		external: false
	},
	{ name: 'X', what: `${contact.xHandle} · send me a DM`, href: contact.x, external: true }
] as const;
