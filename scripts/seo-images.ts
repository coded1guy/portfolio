/**
 * Makes the pictures search engines and link previews use, from the site's own
 * fonts, colours, portrait, logo and copy:
 *
 * - static/og/home.jpg and static/og/contact.jpg: the link-preview cards, 1200 × 630
 * - static/favicon.ico: 16, 32 and 48 px, for browsers and tools that ask for it by name
 * - static/apple-touch-icon.png: 180 px, for phone home screens
 *
 * Both icons are drawn from static/favicon.svg.
 *
 *   npm run seo:images
 *
 * Run it again after changing the copy, portrait or logo they show. The results
 * are committed, so the site's build needs no browser.
 */
import fs from 'node:fs';
import { chromium } from '@playwright/test';
import { channels, contactPage } from '../src/lib/content/contact.ts';
import { shareImages, type ShareImage } from '../src/lib/content/seo.ts';
import { roleSequence, site } from '../src/lib/content/site.ts';

/** The build check's budget for any one image. */
const MAX_BYTES = 100 * 1024;

const asset = (file: string) => fs.readFileSync(`src/lib/assets/${file}`);
const dataUri = (file: string, type: string) => `data:${type};base64,${asset(file).toString('base64')}`;

// The design tokens, straight from the stylesheet, so the cards keep the site's colours.
const css = fs.readFileSync('src/app.css', 'utf-8');
const colours = Object.fromEntries([...css.matchAll(/--color-([\w-]+):\s*(#[0-9a-f]{3,8});/gi)].map(([, name, value]) => [name, value]));
const tokens = Object.entries(colours).map(([name, value]) => `--color-${name}: ${value};`).join(' ');

const base = `
	@font-face { font-family: 'Nunito Sans'; src: url(${dataUri('fonts/nunito-sans-var-latin.woff2', 'font/woff2')}) format('woff2'); font-weight: 200 700; }
	@font-face { font-family: 'Alef'; src: url(${dataUri('fonts/alef-400-latin.woff2', 'font/woff2')}) format('woff2'); font-weight: 400; }
	:root { ${tokens} --brand: var(--color-amaranth-700); --ink: var(--color-charcoal-800); --ink-soft: var(--color-taupe-700); }
	* { margin: 0; padding: 0; box-sizing: border-box; }
	body { width: 1200px; height: 630px; overflow: hidden; font-family: 'Alef', sans-serif; color: var(--ink); -webkit-font-smoothing: antialiased; }
	ul { list-style: none; }
	.heading { font-family: 'Nunito Sans', sans-serif; }
	.logo { display: flex; align-items: center; gap: 16px; font: 700 26px/1 'Nunito Sans', sans-serif; letter-spacing: -0.01em; color: var(--brand); }
	.logo img { width: 56px; height: 56px; }
`;

const logo = `<img src="${dataUri('logo-brand.svg', 'image/svg+xml')}" alt="" />`;
const arrow = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h10M9 4l4 4-4 4" /></svg>`;
const domain = new URL(site.url).hostname.replace(/^www\./, '');
const role = roleSequence.at(-1) ?? [];

/** The landing page's card: the hero's portrait and role, as the page opens. */
const home = `
	<style>
		body { display: flex; gap: 64px; padding: 48px; background: var(--color-snow-50); }
		.portrait { flex: none; width: 458px; height: 534px; border-radius: 24px; object-fit: cover; object-position: 50% 20%; }
		.words { display: flex; flex-direction: column; justify-content: space-between; padding-top: 18px; }
		.name { font-weight: 700; font-size: 38px; line-height: 1.1; letter-spacing: -0.02em; }
		.role { margin-top: 18px; font-weight: 200; font-size: 124px; line-height: 0.98; letter-spacing: -0.039em; }
		.what { margin-top: 26px; font-size: 27px; line-height: 1.4; color: var(--ink-soft); }
	</style>
	<img class="portrait" src="${dataUri('photo/emmanuel-960.jpg', 'image/jpeg')}" alt="" />
	<div class="words">
		<div>
			<p class="heading name">${site.name}</p>
			<h1 class="heading role">${role.join('<br />')}</h1>
			<p class="what">Payment, banking and compliance systems<br />for regulated fintech, in Lagos, Nigeria.</p>
		</div>
		<p class="logo">${logo}${domain}</p>
	</div>
`;

/** The contact page's card: its poster headline, over the three ways to reach me. */
const contact = `
	<style>
		body { display: flex; flex-direction: column; padding: 56px 64px 52px; background: var(--color-amaranth-50); --hairline: color-mix(in srgb, var(--brand) 22%, transparent); }
		.kicker { font-weight: 700; font-size: 22px; line-height: 1.2; letter-spacing: 0.16em; text-transform: uppercase; color: var(--brand); }
		.headline { margin: 14px 0 0 -0.05em; font-weight: 700; font-size: 262px; line-height: 0.86; letter-spacing: -0.055em; color: var(--brand); }
		.channels { display: flex; margin-top: 44px; border-block: 1.5px solid var(--hairline); }
		.channels li { flex: 1 1 auto; display: flex; gap: 24px; align-items: center; justify-content: space-between; padding: 22px 28px; }
		.channels li:first-child { padding-left: 0; }
		.channels li:last-child { padding-right: 0; }
		.channels li + li { border-left: 1.5px solid var(--hairline); }
		.channel { font-weight: 700; font-size: 50px; line-height: 1; letter-spacing: -0.035em; }
		.arrow { display: grid; place-items: center; width: 58px; height: 58px; border-radius: 50%; box-shadow: inset 0 0 0 2px var(--brand); color: var(--brand); }
		.arrow svg { width: 24px; height: 24px; }
		li:first-child .arrow { background: var(--brand); box-shadow: none; color: var(--color-snow-50); }
		.foot { display: flex; align-items: center; justify-content: space-between; margin-top: auto; }
		.who { font-size: 26px; color: var(--ink-soft); }
	</style>
	<p class="heading kicker">${contactPage.overline}</p>
	<h1 class="heading headline">${contactPage.headline}</h1>
	<ul class="channels">
		${channels.map((channel) => `<li><span class="heading channel">${channel.name}</span><span class="arrow">${arrow}</span></li>`).join('')}
	</ul>
	<div class="foot">
		<p class="logo">${logo}${domain}</p>
		<p class="who">${site.name} · Backend engineer in Lagos, Nigeria</p>
	</div>
`;

const page = await (await chromium.launch({ channel: 'chrome' })).newPage({ deviceScaleFactor: 1 });

async function render(body: string, width: number, height: number) {
	await page.setViewportSize({ width, height });
	await page.setContent(`<!doctype html><html lang="en"><head><style>${base}</style></head><body>${body}</body></html>`);
	await page.evaluate(() => document.fonts.ready);
}

/** The best JPEG quality that stays within the image budget. */
async function card(image: ShareImage, body: string) {
	await render(body, image.width, image.height);
	for (let quality = 92; quality >= 50; quality -= 4) {
		const jpeg = await page.screenshot({ type: 'jpeg', quality });
		if (jpeg.length <= MAX_BYTES) return write(`static${image.src}`, jpeg, `quality ${quality}`);
	}
	throw new Error(`${image.src} stays over ${MAX_BYTES / 1024} KB even at quality 50`);
}

/** The favicon's disc at one size: on a transparent background unless one is given. */
async function icon(size: number, background?: string, scale = 1) {
	const svg = fs.readFileSync('static/favicon.svg', 'utf-8');
	await render(
		`<style>body { width: ${size}px; height: ${size}px; display: grid; place-items: center; background: ${background ?? 'transparent'}; } svg { display: block; width: ${size * scale}px; height: ${size * scale}px; }</style>${svg}`,
		size,
		size
	);
	return page.screenshot({ type: 'png', omitBackground: !background });
}

/** An .ico file holding PNGs, one entry per size (PNG entries work in every browser since IE 11). */
function ico(images: { size: number; png: Buffer }[]) {
	const header = Buffer.alloc(6);
	header.writeUInt16LE(1, 2); // type: icon
	header.writeUInt16LE(images.length, 4);
	let offset = header.length + 16 * images.length;
	const entries = images.map(({ size, png }) => {
		const entry = Buffer.alloc(16);
		entry.writeUInt8(size, 0); // width
		entry.writeUInt8(size, 1); // height
		entry.writeUInt16LE(1, 4); // colour planes
		entry.writeUInt16LE(32, 6); // bits per pixel
		entry.writeUInt32LE(png.length, 8);
		entry.writeUInt32LE(offset, 12);
		offset += png.length;
		return entry;
	});
	return Buffer.concat([header, ...entries, ...images.map(({ png }) => png)]);
}

function write(file: string, data: Buffer, note = '') {
	fs.mkdirSync(file.slice(0, file.lastIndexOf('/')), { recursive: true });
	fs.writeFileSync(file, data);
	console.log(`  ${file}: ${(data.length / 1024).toFixed(1)} KB${note ? ` (${note})` : ''}`);
}

console.log('Pictures for search and sharing:');
await card(shareImages.home, home);
await card(shareImages.contact, contact);
const icons = [];
for (const size of [16, 32, 48]) icons.push({ size, png: await icon(size) });
write('static/favicon.ico', ico(icons));
// Phones round the corners and show no transparency, so the disc sits on the page colour.
write('static/apple-touch-icon.png', await icon(180, colours['snow-50'], 0.8));
await page.context().browser()?.close();
