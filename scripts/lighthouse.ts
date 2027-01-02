/**
 * Lighthouse, mobile and desktop, against the production build: the scores a
 * visitor's first, cold load would get (the intro plays). Fails if any
 * category is under budget. Reports go to reports/lighthouse/.
 *
 *   npm run build && npm run test:lighthouse
 *
 * LH_RUNS=n runs each preset n times and scores the median run (default 3),
 * because single Lighthouse runs are noisy.
 */
import fs from 'node:fs';
import lighthouse, { type Flags, type RunnerResult } from 'lighthouse';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';
import { chromium } from 'playwright';
import { preview } from './serve.ts';

const budgets: Record<string, number> = {
	performance: 0.95,
	accessibility: 1,
	'best-practices': 1,
	seo: 1
};

const presets = { mobile: undefined, desktop: desktopConfig };
const runs = Math.max(1, Number(process.env.LH_RUNS ?? 3));
const outDir = 'reports/lighthouse';
const PORT = 4174;
const DEBUG_PORT = 9223;

const server = await preview(PORT);
const browser = await chromium.launch({ channel: 'chrome', args: [`--remote-debugging-port=${DEBUG_PORT}`] });
fs.mkdirSync(outDir, { recursive: true });

let failed = false;
try {
	for (const [name, config] of Object.entries(presets)) {
		const results: RunnerResult[] = [];
		for (let i = 0; i < runs; i++) {
			const flags: Flags = { port: DEBUG_PORT, output: ['json', 'html'], logLevel: 'error' };
			const result = await lighthouse(`${server.url}/`, flags, config);
			if (!result) throw new Error('Lighthouse returned no result');
			results.push(result);
		}

		const score = (r: RunnerResult) => r.lhr.categories.performance?.score ?? 0;
		const median = [...results].sort((a, b) => score(a) - score(b))[Math.floor(results.length / 2)] as RunnerResult;
		const [json, html] = median.report as string[];
		fs.writeFileSync(`${outDir}/${name}.json`, json ?? '');
		fs.writeFileSync(`${outDir}/${name}.html`, html ?? '');

		const audits = median.lhr.audits;
		const metric = (id: string) => audits[id]?.displayValue ?? '?';
		console.log(`\n${name} (median of ${runs}; performance runs: ${results.map((r) => Math.round(score(r) * 100)).join(', ')})`);
		console.log(
			`  FCP ${metric('first-contentful-paint')} · LCP ${metric('largest-contentful-paint')} · TBT ${metric('total-blocking-time')} · CLS ${metric('cumulative-layout-shift')} · SI ${metric('speed-index')}`
		);

		for (const [id, min] of Object.entries(budgets)) {
			const category = median.lhr.categories[id];
			const value = category?.score ?? 0;
			const ok = value >= min;
			failed ||= !ok;
			console.log(`  ${ok ? '✓' : '✗'} ${category?.title ?? id}: ${Math.round(value * 100)} (budget ${min * 100})`);
			if (!ok) {
				for (const ref of category?.auditRefs ?? []) {
					const audit = audits[ref.id];
					if (ref.weight > 0 && audit && audit.score !== null && audit.score < 0.9) {
						console.log(`      - ${audit.title}${audit.displayValue ? `: ${audit.displayValue}` : ''}`);
					}
				}
			}
		}
	}
} finally {
	await browser.close();
	server.close();
}

console.log(`\nReports: ${outDir}/`);
if (failed) process.exit(1);
