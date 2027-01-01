/**
 * The experience section, after the booking aside (Penpot: Pages › 06 · Experience).
 * Earliest to latest. Each stop says what I handled and the difference it made,
 * for technical and non-technical readers alike, then the skills it took.
 * Every number comes from the content pack's facts sheet.
 */

/** One impact tile: a headline number, or a short statement where there is no number. */
export interface Impact {
	kind: 'number' | 'words';
	value: string;
	label: string;
}

export interface Stop {
	/** Short start date for the rail, e.g. "Aug 2020". */
	start: string;
	/** The full span for the card, e.g. "Aug 2020 – May 2023 · Remote". */
	span: string;
	org: string;
	role: string;
	/** Still going. */
	now: boolean;
	/** One plain-words line on the difference it made. */
	summary: string;
	handled: string[];
	impact: Impact[];
	skills: string[];
	/** A footnote for a starred number. */
	note?: string;
}

export const experienceIntro = {
	overline: 'Experience',
	headline: 'Six years, earliest to latest.',
	sub: 'I take on the hard problems and give them my best, because anything less isn’t worth doing. Here’s what I handled, and the difference it made.'
} as const;

const number = (value: string, label: string): Impact => ({ kind: 'number', value, label });
const words = (value: string, label: string): Impact => ({ kind: 'words', value, label });
/** The group behind three of the stops; kept on one line when the role wraps. */
const group = 'Winter\u00a0Holding';

export const stops: Stop[] = [
	{
		start: 'Aug 2020',
		span: 'Aug 2020 – May 2023 · Remote',
		org: 'Dumela Corp',
		role: 'Software Engineer',
		now: false,
		summary: 'Nearly three years building for clients, fully remote.',
		handled: [
			'Built websites and business tools for edtech and manufacturing clients',
			'Built the LMS and website for a finance tutorial centre',
			'Built the frontend of a recruitment platform Dumela used in-house'
		],
		impact: [words('Nearly 3 years', 'delivering for clients, fully remote'), words('An LMS and site', 'for a finance tutorial centre')],
		skills: ['Client work', 'Remote delivery', 'Web development', 'Frontend']
	},
	{
		start: 'Aug 2022',
		span: 'Aug 2022 – Jan 2023',
		org: 'Space Universe',
		role: 'Front-End Developer',
		now: false,
		summary: 'The first version of a web app for 100+ radio stations.',
		handled: ['Built the first version of the Transmit web app for radio stations'],
		impact: [number('100+', 'radio stations on the Transmit web app'), words('Version one', 'of Transmit, which I built')],
		skills: ['Frontend', 'Shipping a first version']
	},
	{
		start: 'Aug 2024',
		span: 'Aug 2024 – now',
		org: 'Freelance',
		role: 'Software Engineer',
		now: true,
		summary: 'Leading builds for clients, and cutting what they cost to run.',
		handled: [
			'Led an FMCG e-commerce build with a 3-person team',
			'Cut the client’s hosting bill by 60%',
			'Co-built Gateway Shield and led its delivery (it has its own stop)'
		],
		impact: [number('60%', 'lower hosting cost for the client'), number('3-person', 'team I led on that build')],
		skills: ['Team leadership', 'Client work', 'Cost control', 'Backend']
	},
	{
		start: 'Apr 2025',
		span: 'Apr – Nov 2025 · SIWES',
		org: 'Meristem Securities',
		role: 'SIWES · IT and backend',
		now: false,
		summary: 'Kept the whole office working, and the shareholder meetings running smoothly.',
		handled: [
			'Ran the network infrastructure and unblocked staff across the board, so every team could do the work that matters',
			'Set up the local network, technical portals and voting-device mapping for the shareholder meetings of FirstHoldCo, Food Concepts, R.T. Briscoe, Regency Alliance, NMRC and more',
			'Sole backend engineer on an internal staff-education CMS'
		],
		impact: [
			words('Smooth AGMs', 'for FirstHoldCo, NMRC and more'),
			words('Staff unblocked', 'across the whole office'),
			words('Won the ideathon', 'with a gamification strategy for WealthBuddy'),
			words('Sole backend', 'on the staff-education CMS')
		],
		skills: ['Network infrastructure', 'IT support', 'Event tech', 'NestJS', 'PostgreSQL']
	},
	{
		start: 'May 2025',
		span: 'May – Nov 2025 · Phase 2 ongoing',
		org: 'Gateway Shield',
		role: 'Co-built backend · GovTech',
		now: false,
		summary: 'A safety platform for the police and the public, across Ogun State.',
		handled: [
			'Co-built the backend from scratch (about 60%) and led technical delivery with the Ogun State Police Command',
			'Designed how reports reach the police, and the notifications behind them',
			'Now building about 90% of Phase 2, taking it to 5 more states'
		],
		impact: [
			number('1,600+', 'users'),
			number('1,000+', 'cases resolved in 2026'),
			number('All 20', 'LGAs in Ogun State'),
			number('17+', 'national outlets covered the launch')
		],
		skills: ['Technical delivery', 'Working with government', 'Backend architecture', 'NATS JetStream']
	},
	// Winter Holding: I've worked across the group's business units, one stop each.
	{
		start: 'Dec 2025',
		span: 'Dec 2025 – Mar 2026 · Remote, Lagos',
		org: 'Omora',
		role: `Senior Backend Engineer · ${group}`,
		now: false,
		summary: 'Built how money moves on an investment platform, in naira and in crypto.',
		handled: [
			'Built the Polaris Bank integration on my own, so customers could pay in, cash out, and move between naira and crypto',
			'Built the Quidax crypto integration on my own too, with live prices rechecked at every trade',
			'Owned the identity checks and who can approve what on business accounts, and led the fixes when the books didn’t match'
		],
		impact: [
			words('Built solo', 'both integrations: Polaris Bank, and Quidax for crypto'),
			words('Fewer manual reviews', 'after a smarter retry on ID name mismatches')
		],
		skills: ['Bank integrations', 'Crypto', 'Identity checks', 'Access control', 'Reconciliation']
	},
	{
		start: 'Mar 2026',
		span: 'Mar 2026 – now · Remote, Lagos',
		org: 'PennyTree',
		role: `Senior Backend Engineer · ${group}`,
		now: true,
		summary: 'Keeping customers’ money moving, at a fintech powered by Penn MFB.',
		handled: [
			'Built the bank, bills and fraud-monitoring integrations on my own, plus a recovery pipeline for failed transactions',
			'Manage the card, CoralPay and credit bureau integrations; made the old core faster and steadier',
			'Next, in 2027: on the team building Penn MFB’s core banking rails'
		],
		impact: [
			number('Hundreds of millions', 'of naira through Globus Bank, integrated solo'),
			number('2 hrs to 3 s', 'for the accounts team’s reconciliation export'),
			number('3,000+', 'referred users, no technical failures'),
			number('100%*', 'reliability on accounts and bill payments')
		],
		skills: ['Payments', 'Reliability', 'Fraud monitoring', 'Security', 'C#/.NET'],
		note: '*On our side, provider outages excluded.'
	},
	// Not part of the group.
	{
		start: 'Sep 2026',
		span: 'Sep 2026 – now',
		org: 'Quant Technologies',
		role: 'Forward deployed engineer',
		now: true,
		summary: 'Forward deployed on a robo-advisory MVP, through SEC licensing.',
		handled: ['Forward deployed: building the robo-advisory MVP', 'Part of the SEC licensing meetings'],
		impact: [words('MVP in build', 'robo-advisory'), words('SEC licensing', 'meetings, alongside the build')],
		skills: ['Forward deployed', 'Robo-advisory', 'Regulatory work']
	},
	{
		start: 'Nov 2026',
		span: 'Nov 2026 – now · Remote, Lagos',
		org: 'PennyTree Crowdfunding',
		role: `Technical lead · ${group}`,
		now: true,
		summary: 'Leading the tech for a new investment crowdfunding platform, built to SEC rules.',
		handled: [
			'Run the stakeholder sessions, turn the business model and the SEC rules into requirements, and design the system',
			'Lead the build, frontend and backend, and direct a frontend engineer',
			'Designing how money moves safely: investor checks, two-person approvals, and a purchase flow that can’t oversell an offer'
		],
		impact: [
			words('Technical lead', 'from the first stakeholder session to the build'),
			words('SEC rules', 'built into the requirements, before any code'),
			words('Two-person sign-off', 'so no one officer can approve a raise alone'),
			words('No overselling', 'units lock the moment an investor commits')
		],
		skills: ['Stakeholders', 'Requirements', 'System design', 'Team leadership', 'Compliance']
	}
];

/**
 * Things that don't belong to one employer, in a band under the experience.
 * Each label marks its one key phrase with asterisks, e.g. 'beginners *taught* web development'.
 */
export const alongTheWay = [
	{ value: '100+', label: 'beginners *taught* web development' },
	{ value: '10+', label: 'engineers *co-led* at Engineering Career Expo' },
	{ value: '2024, 2025', label: 'frontend engineer for *APIConf and DevFest Lagos*' },
	{ value: 'AWS', label: 'certified *Solutions Architect* – Associate' }
] as const;
