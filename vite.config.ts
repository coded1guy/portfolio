import { createHash } from 'node:crypto';
import fs from 'node:fs';
import adapterStatic from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import type { Adapter } from '@sveltejs/kit';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

/** CSP hashes for the inline scripts in src/app.html (the intro boot script). */
function appHtmlScriptHashes(): `sha256-${string}`[] {
	const html = fs.readFileSync('src/app.html', 'utf-8');
	return [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(
		([, code]) => `sha256-${createHash('sha256').update(code ?? '').digest('base64')}` as const
	);
}

/**
 * Response headers for every path. Prerendered pages also carry a strict CSP
 * <meta> tag (see `csp` below); this header adds the directives a <meta> tag
 * can't express (frame-ancestors).
 */
const securityHeaders: Record<string, string> = {
	'Content-Security-Policy': "frame-ancestors 'none'; base-uri 'none'; object-src 'none'; form-action 'self'",
	'Strict-Transport-Security': 'max-age=63072000; includeSubDomains',
	'X-Content-Type-Options': 'nosniff',
	'X-Frame-Options': 'DENY',
	'Referrer-Policy': 'strict-origin-when-cross-origin',
	'Cross-Origin-Opener-Policy': 'same-origin',
	// No browsing-topics: Chrome no longer recognises it and logs a warning on every page.
	'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()'
};

/**
 * adapter-static. On Vercel it runs in zero-config mode (which only works with
 * no options) and writes Vercel's Build Output config itself, so we extend that
 * file directly instead of relying on vercel.json: security headers on every
 * path, and our own 404 page for unknown URLs.
 */
function adapter(): Adapter {
	const onVercel = !!process.env.VERCEL;
	const base = onVercel ? adapterStatic() : adapterStatic({ fallback: '404.html' });
	return {
		...base,
		async adapt(builder) {
			await base.adapt(builder);
			if (!onVercel) return;
			const out = '.vercel/output';
			await builder.generateFallback(`${out}/static/404.html`);
			const config = JSON.parse(fs.readFileSync(`${out}/config.json`, 'utf-8'));
			config.routes.unshift({ src: '/.*', headers: securityHeaders, continue: true });
			config.routes.push({ handle: 'error' }, { src: '/.*', status: 404, dest: '/404.html' });
			fs.writeFileSync(`${out}/config.json`, JSON.stringify(config, null, '  '));
			builder.log.minor('Added security headers and 404 page to Vercel output');
		}
	};
}

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter(),
			// Inline the stylesheets so first paint needs no extra request. Hashed into the CSP.
			// Raised from 32 KB when the landing's own sheet (raw, before gzip) grew past it;
			// the build check's HTML budget keeps the page in check.
			inlineStyleThreshold: 65_536,
			csp: {
				mode: 'hash',
				directives: {
					'default-src': ['self'],
					'script-src': ['self', ...appHtmlScriptHashes()],
					'style-src': ['self'],
					// <style> elements must be ours (Kit hashes the ones it inlines).
					'style-src-elem': ['self'],
					// Kit and Svelte set a few inline style attributes (e.g. the route announcer).
					'style-src-attr': ['unsafe-inline'],
					'img-src': ['self', 'data:'],
					'font-src': ['self'],
					'media-src': ['self'],
					'connect-src': ['self'],
					'object-src': ['none'],
					'base-uri': ['none'],
					'form-action': ['self'],
					'upgrade-insecure-requests': true
				}
			}
		})
	]
});
