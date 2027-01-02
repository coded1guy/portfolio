/**
 * The closing call to action, after the skills section (Penpot: Pages › 11 · Work with me aside).
 * One big question, two lines and one button.
 */
export const work = {
	kicker: 'Work with me',
	question: 'Got a hard problem?',
	answer: 'Bring it to me.',
	lines: [
		'I take on backend roles, contract builds and technical planning, in fintech and beyond.',
		'Tell me what you’re working on and I’ll tell you how I’d approach it.'
	],
	action: { label: 'Start a conversation', href: '/contact' }
} as const;
