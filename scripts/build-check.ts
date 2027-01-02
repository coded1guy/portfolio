/**
 * Builds the site and fails if the build errors, prints any warning, misses
 * an expected page, ships without its CSP or what search engines read, or
 * goes over a size budget.
 *
 *   npm run test:build
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { shareImages } from '../src/lib/content/seo.ts';
import { indexed, placeholders, resume, sections, site } from '../src/lib/content/site.ts';

const OUT = 'build';
const KB = 1024;

/** Gzipped bytes, which is what visitors download. */
const budgets = {
	/**
	 * Every script in the build, all pages together. Raised from 60 KB with the
	 * experience section: most of the growth is its copy, which the page needs in
	 * its script to swap the card. Raised from 66 KB when the video went live: it
	 * was 21 bytes under, and the video's sources and the copy fixes added 28.
	 * Raised from 67 KB with the contact page: its own script is 1.7 KB of the
	 * 2.1 KB it added (its copy, links and markup). Raised from 69 KB for search
	 * and sharing: each page's script keeps its own head tags (they change as
	 * you move between pages) and the structured data, 1.7 KB, less the 1.2 KB
	 * the favicon took while it was inlined: 0.5 KB over 69 in all.
	 */
	js: 70 * KB,
	/**
	 * The landing page document, including its inlined CSS (inlined so first paint
	 * needs no stylesheet request). Raised from 20 KB when the services section
	 * landed, and from 24 KB with the experience section: each landing section
	 * adds markup and CSS. Raised from 30 KB when the along-the-way band under
	 * the experience came back bigger, key words picked out: it was 48 bytes over.
	 */
	html: 31 * KB,
	/** Both fonts. */
	fonts: 35 * KB,
	/** Any single image. */
	image: 100 * KB
};

const problems: string[] = [];
const fail = (message: string) => problems.push(message);

// 1. The build itself: no errors, no warnings.
const build = spawnSync('npx', ['vite', 'build'], { encoding: 'utf-8', env: { ...process.env, FORCE_COLOR: '0' } });
const log = `${build.stdout}\n${build.stderr}`;
if (build.status !== 0) fail(`vite build exited with ${build.status}\n${log}`);
const warnings = log.split('\n').filter((line) => /\bwarn(ing)?\b|\(!\)|\berror\b/i.test(line));
for (const line of warnings) fail(`build output: ${line.trim()}`);

// 2. Every page is there, with the files search engines and link previews ask for.
const expected = [
	'index.html',
	'404.html',
	'robots.txt',
	'sitemap.xml',
	'favicon.ico',
	'favicon.svg',
	'apple-touch-icon.png',
	...Object.values(shareImages).map((image) => image.src.slice(1)),
	...sections.map((section) => `${section}.html`)
];
for (const file of expected) if (!fs.existsSync(path.join(OUT, file))) fail(`missing ${file}`);

// The resume buttons only show once `resume.href` is set: the file must ship with them.
if (resume.href && !fs.existsSync(path.join(OUT, resume.href))) fail(`resume.href is ${resume.href}, but there is no such file: put the PDF in static/`);

// 3. Every page carries the CSP, with no inline-script escape hatch.
for (const file of expected.filter((f) => f.endsWith('.html'))) {
	const full = path.join(OUT, file);
	if (!fs.existsSync(full)) continue;
	const csp = fs.readFileSync(full, 'utf-8').match(/<meta http-equiv="content-security-policy" content="([^"]+)"/)?.[1];
	if (!csp) fail(`${file} has no Content-Security-Policy`);
	else if (/script-src[^;]*'unsafe-inline'/.test(csp)) fail(`${file} allows inline scripts`);
}

// 4. What search engines read: every page has a title and a description; the
// pages they should list have their one address and a link-preview card, and
// are the pages in the sitemap; the placeholders ask to stay out.
const read = (file: string) => (fs.existsSync(path.join(OUT, file)) ? fs.readFileSync(path.join(OUT, file), 'utf-8') : '');
const fileFor = (page: string) => (page === '/' ? 'index.html' : `${page.slice(1)}.html`);
const canonical = (html: string) => html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
const noindex = (html: string) => /<meta name="robots" content="noindex"/.test(html);
for (const page of [...indexed, ...placeholders.map((section) => `/${section}`)]) {
	const file = fileFor(page);
	const html = read(file);
	if (!html) continue;
	if (!/<title>[^<]+<\/title>/.test(html)) fail(`${file} has no title`);
	if (!/<meta name="description" content="[^"]+"/.test(html)) fail(`${file} has no description`);
	if (indexed.includes(page)) {
		if (canonical(html) !== `${site.url}${page}`) fail(`${file}'s canonical address is ${canonical(html)}, not ${site.url}${page}`);
		if (noindex(html)) fail(`${file} asks to stay out of search, but the sitemap lists it`);
		const image = html.match(/<meta property="og:image" content="([^"]*)"/)?.[1] ?? '';
		if (!image.startsWith(`${site.url}/`) || !fs.existsSync(path.join(OUT, image.slice(site.url.length)))) fail(`${file}'s link-preview image ${image || '(none)'} is not in the build`);
	} else if (!noindex(html) || canonical(html)) fail(`${file} is a placeholder: it should ask to stay out of search, with no canonical address`);
}
const listed = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);
const pages = indexed.map((page) => `${site.url}${page}`);
if (listed.join() !== pages.join()) fail(`sitemap.xml lists ${listed.join(', ') || 'nothing'}, not ${pages.join(', ')}`);
if (!read('robots.txt').includes(`Sitemap: ${site.url}/sitemap.xml`)) fail('robots.txt does not point to the sitemap');

// 5. Size budgets.
function files(dir: string): string[] {
	return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
		const full = path.join(dir, entry.name);
		return entry.isDirectory() ? files(full) : [full];
	});
}
const gz = (file: string) => gzipSync(fs.readFileSync(file)).length;
const all = fs.existsSync(OUT) ? files(OUT) : [];
const sum = (list: string[]) => list.reduce((total, file) => total + gz(file), 0);
const kb = (bytes: number) => `${(bytes / KB).toFixed(1)} KB`;

const sizes = {
	js: sum(all.filter((f) => f.endsWith('.js'))),
	html: fs.existsSync(path.join(OUT, 'index.html')) ? gz(path.join(OUT, 'index.html')) : 0,
	fonts: all.filter((f) => f.endsWith('.woff2')).reduce((t, f) => t + fs.statSync(f).size, 0)
};
const images = all.filter((f) => /\.(avif|webp|jpe?g|png)$/.test(f)).map((f) => ({ file: f, size: fs.statSync(f).size }));

console.log('Sizes (gzip):');
for (const [name, size] of Object.entries(sizes)) {
	const budget = budgets[name as keyof typeof sizes];
	console.log(`  ${size <= budget ? '✓' : '✗'} ${name}: ${kb(size)} (budget ${kb(budget)})`);
	if (size > budget) fail(`${name} is ${kb(size)}, over its ${kb(budget)} budget`);
}
const largest = images.sort((a, b) => b.size - a.size)[0];
if (largest) console.log(`  ${largest.size <= budgets.image ? '✓' : '✗'} largest image: ${kb(largest.size)} (budget ${kb(budgets.image)})`);
for (const { file, size } of images) if (size > budgets.image) fail(`${path.basename(file)} is ${kb(size)}, over ${kb(budgets.image)}`);

if (problems.length) {
	console.error(`\nBuild check failed:\n${problems.map((p) => `  - ${p}`).join('\n')}`);
	process.exit(1);
}
console.log(`\nBuild check passed: ${expected.length} files, CSP and search tags on every page, no warnings.`);
