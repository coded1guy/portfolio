/**
 * The technical review call to action, between the problem section and services
 * (Penpot: Pages › 03 · Review CTA). One action: get in touch to book a session.
 */
export const review = {
	overline: 'Technical review',
	headline: 'Need a technical review of your system?',
	sub: 'Find out where your system really stands: how it behaves across environments, whether it holds up under load, and how it measures up to today’s security threats.',
	questions: [
		{
			title: 'How does it behave across environments?',
			line: 'Development, staging and production: where they drift apart, and what that hides.'
		},
		{
			title: 'Does it hold up under load?',
			line: 'Load tests on the flows that carry your busiest days, with numbers before and after.'
		},
		{
			title: 'Is it ready for today’s security threats?',
			line: 'Versions, code patterns and data handling, checked against how attacks happen now.'
		}
	],
	action: { lead: 'Contact us now to book a session.', label: 'Contact us now', href: '/contact' }
} as const;
