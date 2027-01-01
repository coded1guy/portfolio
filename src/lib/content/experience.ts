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
			'Designed how reports reach the police, and kept reporters anonymous',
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
	{
		start: 'Dec 2025',
		span: 'Dec 2025 – now · Remote, Lagos',
		org: 'Winter Holding',
		role: 'Senior Backend Engineer',
		now: true,
		summary: 'Keeping money moving across a fintech group, and building what’s next.',
		handled: [
			'Technical owner of a new crowdfunding platform: I run the stakeholder sessions, write the requirements, design it and lead the build, to SEC rules',
			'Keep customers’ money moving: bank, bills, card, KYC and AML integrations, plus a recovery pipeline for failed transactions',
			'Direct a frontend engineer; moving the company’s .NET services to .NET 10'
		],
		impact: [
			number('Hundreds of millions', 'of naira through Globus, built solo'),
			number('2 hrs to 3 s', 'reconciliation export'),
			number('3,000+', 'users, no technical failures'),
			number('100%*', 'service reliability')
		],
		skills: ['Stakeholders', 'Requirements', 'System design', 'C#/.NET', 'KYC/AML'],
		note: '*On our side, provider outages excluded.'
	},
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
	}
];

/** Small things that don't belong to one employer. */
export const alongTheWay = [
	{ value: '100+', label: 'beginners taught web development' },
	{ value: '10+', label: 'engineers co-led at Engineering Career Expo' },
	{ value: '2024, 2025', label: 'APIConf and DevFest Lagos' },
	{ value: 'AWS', label: 'Solutions Architect – Associate' }
] as const;
