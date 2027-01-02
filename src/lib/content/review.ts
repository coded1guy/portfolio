/**
 * The technical review call to action, between the problem section and services
 * (Penpot: Pages › 03 · Review CTA). Three questions a review answers, then a
 * planning card for work that has not been built yet. One action: get in touch
 * to set up a session.
 */
export const review = {
	overline: 'Technical review and planning',
	headline: 'Need a technical review or a plan for your system?',
	sub: 'Find out where your system really stands, or plan the next one before it is built. Whether you need to move fast or build for the long run, you’ll know the trade-offs before you commit.',
	questions: [
		{
			title: 'How does it behave across environments?',
			line: 'Development, staging and production: where they drift apart, and what that hides.'
		},
		{
			title: 'Does it hold up under load?',
			line: 'Load tests on the flows that carry your busiest days: the crash points and bottlenecks, with numbers before and after.'
		},
		{
			title: 'Is it ready for today’s security threats?',
			line: 'Versions, code patterns and data handling, checked against how attacks happen now.'
		}
	],
	plan: {
		title: 'What will it take to build?',
		line: 'System design and architecture research, clear requirements, and the cost in compute, development time and money.'
	},
	action: { lead: 'Contact me now to set up a session.', label: 'Contact me now', href: '/contact' }
} as const;
