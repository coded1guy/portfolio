/**
 * The problem section, straight after the hero (Penpot: Pages › 02 · Problem).
 * Ten places a fintech system can fail, in four groups. The cases are typical
 * patterns, not client incidents.
 */
export interface Problem {
	group: ProblemGroup;
	title: string;
	/** One line under the title. */
	line: string;
	/** A short, typical case. */
	story: string;
	cost: string;
	takes: string;
}

export const problemGroups = [
	'Providers and integrations',
	'Compliance and data',
	'Money movement and security',
	'Performance and operations'
] as const;

export type ProblemGroup = (typeof problemGroups)[number];

export const problemIntro = {
	overline: 'The problem',
	headline: 'The world is racing into AI. Is your fintech still playing catch-up on the basics?',
	sub: 'Moving money is the easy part. Are you covered all round? Here are ten places your system can fail, from the provider to your own code, and they’re still only part of the picture.'
} as const;

export const problems: readonly Problem[] = [
	{
		group: 'Providers and integrations',
		title: 'Peak-day failures',
		line: 'Peak days expose every weak link.',
		story:
			'On 24 December, transfer volume triples. The provider starts timing out, retries pile up, and customers stare at “pending” for hours on the one day they need it most.',
		cost: 'Failed payments, angry customers and a support queue that won’t clear until January.',
		takes: 'Load-tested flows, safe retries and recovery that clears what’s stuck.'
	},
	{
		group: 'Providers and integrations',
		title: 'Providers that don’t work as documented',
		line: 'Stale docs, and designs that fight yours.',
		story:
			'The docs promise a callback within 30 seconds; in production it sometimes never arrives. The provider only reports status by polling and returns “200 OK” for failures, so your team spends weeks learning how it really behaves.',
		cost: 'Slow launches, guesswork and workarounds left in your codebase.',
		takes: 'Real provider experience, and an adapter that hides their quirks behind your own interface.'
	},
	{
		group: 'Providers and integrations',
		title: 'Many providers for one service',
		line: 'Reliability here means redundancy.',
		story:
			'One bank goes down every few days, so you add a second and a third for the same payout. Now each has different errors, limits and settlement times.',
		cost: 'Duplicated code and failover nobody fully trusts.',
		takes: 'A provider resolver with health checks and clean failover.'
	},
	{
		group: 'Compliance and data',
		title: 'KYC and AML that hold up',
		line: 'BVN, NIN, liveness, address and AML screening.',
		story:
			'A fraudster opens an account and moves stolen funds through it. The EFCC asks for the customer’s details, and you find the verified BVN, ID and address were never stored. The business now answers for negligence.',
		cost: 'Regulatory penalties, frozen accounts and reputational damage.',
		takes: 'Onboarding that verifies properly and keeps an audit trail you can hand over.'
	},
	{
		group: 'Compliance and data',
		title: 'Customer data leaking through logs',
		line: 'NDPA, GDPR and NDPR are not optional.',
		story:
			'Request logs hold passwords, BVNs and card details in plain text. Anyone who reaches the log store, a database backup or unencrypted network traffic can read them.',
		cost: 'A breach waiting to happen, and fines under the NDPA and GDPR.',
		takes: 'Redacted logs, encryption in transit and at rest, and least-privilege access.'
	},
	{
		group: 'Money movement and security',
		title: 'Payment rails that break under load',
		line: 'Ledgers, locks and idempotency.',
		story:
			'Two withdrawal requests hit the same wallet at the same moment. Without a row lock both pass the balance check, and the customer withdraws twice.',
		cost: 'Money that leaves and can’t be accounted for.',
		takes: 'Double-entry ledgers, row locks on wallets and idempotent flows.'
	},
	{
		group: 'Money movement and security',
		title: 'Security under active attack',
		line: 'Attackers move faster every year.',
		story: 'An outdated package with a known flaw sits in the money path. Attackers scan for it within days of the flaw going public.',
		cost: 'Fraud, data theft and a very public apology.',
		takes: 'Stable, patched versions and patterns that don’t open doors.'
	},
	{
		group: 'Performance and operations',
		title: 'Slow code and choke points',
		line: 'Bad patterns, leaks, queues and databases.',
		story:
			'A report runs one query per row and takes up to 2 hours. Elsewhere, connections are opened per request and never released, so under load the pool runs dry, a queue backs up behind it and the service stops answering.',
		cost: 'Wasted hours, timeouts, and crashes that look like an attack.',
		takes: 'Profiling, query tuning, bounded pools, timeouts and back-pressure.'
	},
	{
		group: 'Performance and operations',
		title: 'Searching blind when things break',
		line: 'Too little logging and monitoring.',
		story:
			'Customers report failed transfers. There are no useful logs, metrics or alerts, so engineers search blind for hours while the losses grow.',
		cost: 'Long outages, and no evidence for what really happened.',
		takes: 'Structured logs, metrics, traces and alerts set up before you need them.'
	},
	{
		group: 'Performance and operations',
		title: 'Scaling and changing systems safely',
		line: 'Knowing when compute becomes the problem.',
		story:
			'CPU sits at 95% every evening and nobody notices until the app falls over on payday. Meanwhile a sync-to-async migration that touches payouts keeps waiting, because nobody trusts a change to the money path.',
		cost: 'Avoidable outages, and a system that slowly falls behind.',
		takes: 'Capacity monitoring, clear scaling thresholds, staged rollouts and a way back.'
	}
];
