/**
 * The services section, after the problem section (Penpot: Pages › 03 · Services).
 * Six services that between them answer all ten problems, without pointing at
 * them one by one. Every proof line comes from the content pack: real work,
 * real numbers, nothing rounded up.
 */
export interface Service {
	title: string;
	/** One line on the card. */
	line: string;
	/** The proof on the card and at the top of the proof column. */
	stat: string;
	context: string;
	/** Opens the lightbox. */
	intro: string;
	get: readonly string[];
	/** What I've already done that backs it up. */
	done: readonly string[];
	providers?: readonly string[];
	/** The number chip's tint. */
	tint: 'amaranth' | 'cornsilk' | 'sky' | 'mint' | 'taupe' | 'cream';
}

export const servicesIntro = {
	overline: 'Services',
	headline: 'How can I help your fintech?',
	sub: 'Six ways in, each built on work I’ve already shipped. Open a card to see what you get and the proof behind it.'
} as const;

export const steps = [
	{ title: 'Short call', text: 'Your product, risk and limits' },
	{ title: 'Fixed scope', text: 'A proposal with a timeline' },
	{ title: 'Build and hand over', text: 'Tested, documented, yours' }
] as const;

export const services: readonly Service[] = [
	{
		title: 'Provider integrations',
		line: 'Banks, bills, cards, credit bureau, KYC and AML providers, behind one interface that hides their quirks.',
		stat: 'Hundreds of millions of naira',
		context: 'through a bank integration I built solo',
		intro:
			'Provider docs never tell the whole story. Sandbox quirks, undocumented error codes, settlement timing and callbacks usually get learned the slow way. I bring that experience with me.',
		get: [
			'An adapter for each provider behind one interface, so their quirks stay out of your code',
			'A provider resolver with health checks and clean failover',
			'Tests against the provider sandbox, and notes on what the docs leave out',
			'A runbook and a handover session with your team'
		],
		done: [
			'Built the Globus Bank integration solo: virtual accounts, funding and payouts, now through tens of thousands of transactions.',
			'Replaced a provider switch statement with a resolver injected through DI, so every new provider plugs in the same way.'
		],
		providers: ['Globus', 'Wema', 'VFD', 'Polaris Vulte', 'CoralPay', 'Nuvion', 'QoreID', 'Smile ID', 'Dojah', 'Quidax'],
		tint: 'amaranth'
	},
	{
		title: 'Recovery and peak-day reliability',
		line: 'Failed and stuck transactions caught and cleared before customers notice, even on your busiest day.',
		stat: '100% service reliability',
		context: 'on our side, provider outages excluded',
		intro:
			'The unhappy path is the product. Timeouts, reversals and stuck transfers will happen, most of all on your busiest day. What matters is how fast they are caught and cleared.',
		get: [
			'A recovery pipeline that re-pushes or reverses failed transactions based on what went wrong',
			'Safe retries with idempotency keys, so a retry never pays twice',
			'Load tests on the flows that carry your peak days',
			'Reconciliation that shows what is stuck and why'
		],
		done: [
			'Built a recovery pipeline that catches failed transactions and re-pushes or reverses them based on context.',
			'Wema and VFD integrations run at 100% service reliability on our side, provider outages excluded.'
		],
		tint: 'cornsilk'
	},
	{
		title: 'Ledgers and safe money movement',
		line: 'Double-entry ledgers, row locks and idempotent flows, so money can’t leave twice or go missing.',
		stat: 'Lock, release, settle',
		context: 'purchases that can’t oversell an offer',
		intro:
			'Moving money well means never moving it twice. Ledgers that always balance, a lock on every balance check, and flows that are safe to retry.',
		get: [
			'A double-entry ledger that always balances, with an audit trail',
			'Row locks and idempotency on wallets, payouts and purchases',
			'Clear states for every transaction: pending, settled or reversed',
			'Payout tracking you can reconcile against the bank'
		],
		done: [
			'Designed idempotent purchases for an investment crowdfunding platform: units lock when an investor commits, release if payment fails and settle on success.',
			'Built its investor ledger and payout tracking, including withholding tax and payouts through a custodian bank.'
		],
		tint: 'sky'
	},
	{
		title: 'KYC, AML and data protection',
		line: 'BVN, NIN, liveness, address and AML checks that hold up, and customer data that stays private.',
		stat: 'BVN, NIN, liveness, AML',
		context: 'verification built for two fintech products',
		intro:
			'Regulators expect you to know who your customers are and to keep their data safe. I build onboarding that verifies properly and keeps the evidence you may one day be asked for.',
		get: [
			'Onboarding with BVN, NIN, liveness and address checks, stored so you can hand them over',
			'AML screening and transaction monitoring',
			'Maker-checker approvals no single person can push through',
			'Redacted logs, encryption and least-privilege access, in line with the NDPA'
		],
		done: [
			'Built KYC pipelines with QoreID for BVN and NIN, Smile ID for liveness and Dojah for AML screening, plus transaction monitoring.',
			'Designed maker-checker approvals so no single compliance officer can approve a fundraiser, and anonymity by design on Gateway Shield.'
		],
		tint: 'mint'
	},
	{
		title: 'Security and monitoring',
		line: 'Supported versions, safer patterns, and logs, metrics and alerts that show trouble as it starts.',
		stat: '1,600+ people',
		context: 'use Gateway Shield, anonymous by design',
		intro:
			'Attackers look for what you haven’t patched, and you can’t fix what you can’t see. I keep the money path current and make problems visible early.',
		get: [
			'A review of the versions and packages in your money path, and a plan to patch them',
			'Structured logs, metrics, traces and alerts set up before you need them',
			'Durable messaging, so a restart doesn’t lose events',
			'Runbooks for the incidents you will actually have'
		],
		done: [
			'Co-built Gateway Shield with the Ogun State Police Command, with anonymous reporting and durable notifications on NATS JetStream.',
			'Migrating .NET services off .NET 6, which is out of support, to .NET 10.'
		],
		tint: 'taupe'
	},
	{
		title: 'Performance and scaling',
		line: 'Slow queries, leaks and choke points found and fixed, and big changes rolled out safely.',
		stat: '2 hours to 3 seconds',
		context: 'a reconciliation export I fixed',
		intro:
			'Most slow systems have a few choke points. I find them, measure them and fix them, then make sure the next big change can roll out, and roll back, safely.',
		get: [
			'Profiling and query tuning, measured before and after',
			'Bounded pools, timeouts and back-pressure, so load doesn’t take you down',
			'Capacity monitoring with clear thresholds for scaling',
			'Staged rollouts with a way back for risky changes'
		],
		done: [
			'Cut a reconciliation export from up to 2 hours to about 3 seconds with targeted indexes.',
			'Moved a core service from sync to async across account creation, bills and payouts with no deployment issues, and cut a client’s hosting cost by 60%.'
		],
		tint: 'cream'
	}
];
