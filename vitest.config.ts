/**
 * Unit and component tests. Dev-only: nothing here reaches the build.
 *
 * - unit: plain TypeScript logic, in Node (fast).
 * - browser: Svelte components, rendered in real Chrome through Playwright,
 *   so CSS, <dialog>, popover and layout behave as they do for visitors.
 *
 * Coverage is V8's own (no instrumentation step) and covers src/lib.
 */
import { playwright } from '@vitest/browser-playwright';
import { defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config.ts';

export default mergeConfig(
	viteConfig,
	defineConfig({
		test: {
			expect: { requireAssertions: true },
			coverage: {
				provider: 'v8',
				include: ['src/lib/**/*.{ts,svelte}'],
				exclude: ['src/lib/**/*.test.ts', 'src/lib/test/**', 'src/lib/content/**', 'src/lib/index.ts'],
				reporter: ['text', 'html', 'lcov'],
				reportsDirectory: 'coverage',
				thresholds: {
					lines: 95,
					functions: 95,
					statements: 95,
					branches: 80,
					// The intro logic is plain TypeScript: hold it to every branch.
					'src/lib/**/*.ts': { lines: 100, functions: 100, statements: 100, branches: 100 },
					// V8 reports "branches" in the code Svelte compiles from static markup
					// (e.g. a plain <a href="/">) that no test can take, so templates get a lower bar.
					'src/lib/**/*.svelte': { lines: 95, functions: 95, statements: 95, branches: 65 }
				}
			},
			projects: [
				{
					extends: true,
					test: {
						name: 'unit',
						environment: 'node',
						include: ['src/**/*.test.ts'],
						exclude: ['src/**/*.browser.test.ts']
					}
				},
				{
					extends: true,
					test: {
						name: 'browser',
						include: ['src/**/*.browser.test.ts'],
						setupFiles: ['src/lib/test/setup.browser.ts'],
						browser: {
							enabled: true,
							headless: true,
							// The Chrome already on the machine (or CI runner): no browser download.
							provider: playwright({ launchOptions: { channel: 'chrome' } }),
							instances: [{ browser: 'chromium' }]
						}
					}
				}
			]
		}
	})
);
