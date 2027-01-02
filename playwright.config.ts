/**
 * End-to-end tests against the production build (served by `vite preview`),
 * in the Chrome already installed on the machine or CI runner.
 */
import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;

export default defineConfig({
	testDir: 'tests/e2e',
	outputDir: 'test-results',
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 1 : 0,
	reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
	use: {
		baseURL: `http://localhost:${PORT}`,
		channel: 'chrome',
		trace: 'retain-on-failure'
	},
	projects: [
		{ name: 'desktop', use: { ...devices['Desktop Chrome'], channel: 'chrome', viewport: { width: 1440, height: 900 } } },
		// The desktop project only: the responsive spec sets its own viewports, and
		// what search engines read (the seo spec) is the same on every screen.
		{ name: 'mobile', use: { ...devices['Pixel 7'], channel: 'chrome' }, testIgnore: ['responsive.spec.ts', 'seo.spec.ts'] }
	],
	webServer: {
		command: `npm run build && npm run preview -- --port ${PORT} --strictPort`,
		port: PORT,
		reuseExistingServer: !process.env.CI,
		timeout: 120_000
	}
});
