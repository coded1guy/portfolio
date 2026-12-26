<!--
	The footer on every page (Penpot: Pages › 10 · Footer). Charcoal: the only
	dark band on the site, used as an accent to close the page. Who I am in a
	line, the resume to take away (hidden until the PDF is added), quick links
	to the pages and the landing sections, where to find me, the copyright and
	a way back to the top. My name runs across the bottom edge in white at 28%,
	sized to the content width and cut by the page; it's decoration, so
	assistive tech skips it.
-->
<script lang="ts">
	import ArrowIcon from '#lib/components/icons/ArrowIcon.svelte';
	import DownloadIcon from '#lib/components/icons/DownloadIcon.svelte';
	import logo from '#lib/assets/logo-brand.svg';
	import { copyright, footer } from '#lib/content/footer.ts';
	import { navLinks, resume as siteResume, site, type Resume } from '#lib/content/site.ts';

	let { pathname, resume = siteResume, year = new Date().getFullYear() }: { pathname: string; resume?: Resume; year?: number } = $props();

	const home = $derived(pathname === '/');

	/** Back to the top: smoothly unless motion is reduced, and focus starts again from the top. */
	function toTop(event: MouseEvent) {
		event.preventDefault();
		const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
		window.scrollTo({ top: 0, behavior: reduce ? 'instant' : 'smooth' });
		document.querySelector<HTMLElement>('header.site-nav a')?.focus({ preventScroll: true });
	}
</script>

<footer class="site-footer">
	<div class="frame mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-[clamp(2rem,5.5vw,5rem)]">
		<div class="top">
			<div class="lead">
				<div class="where">
					<a href="/" class="brand" aria-label="{site.name}, home">
						<img src={logo} alt="" width="48" height="48" />
					</a>
					<p>{footer.where}</p>
				</div>

				{#if resume.href}
					<div class="resume">
						<p class="kicker">{footer.resume.overline}</p>
						<h2 class="title">{footer.resume.title}</h2>
						<p class="line">{footer.resume.line}</p>
						<div class="action">
							<a class="download" href={resume.href} download={resume.file}>
								<DownloadIcon class="icon" />
								{resume.label}
							</a>
							<span class="format">{footer.resume.format}</span>
						</div>
					</div>
				{/if}
			</div>

			<nav class="links" aria-label="Footer">
				<div class="column">
					<h2 class="heading" id="footer-pages">{footer.headings.pages}</h2>
					<ul aria-labelledby="footer-pages">
						{#each navLinks as link (link.href)}
							<li><a href={link.href} aria-current={pathname === link.href ? 'page' : undefined}>{link.label}</a></li>
						{/each}
					</ul>
				</div>
				<div class="column">
					<h2 class="heading" id="footer-sections">{home ? footer.headings.sections : footer.headings.sectionsElsewhere}</h2>
					<ul aria-labelledby="footer-sections">
						{#each footer.sections as link (link.href)}
							<li><a href={link.href}>{link.label}</a></li>
						{/each}
					</ul>
				</div>
				<div class="column">
					<h2 class="heading" id="footer-find">{footer.headings.find}</h2>
					<ul aria-labelledby="footer-find">
						{#each footer.find as link (link.href)}
							<li>
								<a href={link.href} target={link.external ? '_blank' : undefined} rel={link.external ? 'noopener noreferrer' : undefined}>
									{link.label}
									<ArrowIcon class="out" />
									{#if link.external}<span class="sr-only">{footer.newTab}</span>{/if}
								</a>
							</li>
						{/each}
					</ul>
				</div>
			</nav>
		</div>

		<div class="bottom">
			<p class="copyright">{copyright(year, site.name)}</p>
			<a class="to-top" href="#top" onclick={toTop}>
				{footer.top}
				<ArrowIcon class="up" />
			</a>
		</div>
	</div>

	<div class="signature mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-[clamp(2rem,5.5vw,5rem)]" aria-hidden="true">
		<div class="fit"><span data-name={footer.signature}></span></div>
	</div>
</footer>

<style>
	.site-footer {
		overflow: hidden;
		background: var(--color-charcoal-900);
		color: var(--color-snow-50);
	}

	.frame {
		padding-block: 4rem 0;
	}

	.top {
		display: flex;
		flex-direction: column;
		gap: 3rem;
	}

	/* ---------- Who and the resume ---------- */
	.where {
		display: flex;
		align-items: center;
		gap: 0.875rem;
		font-size: 1rem;
		color: var(--color-taupe-300);
	}

	.brand {
		flex: none;
		border-radius: 999px;
	}

	.brand img {
		width: 2.75rem;
		height: 2.75rem;
	}

	.resume {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		margin-top: 2.5rem;
	}

	.kicker,
	.heading {
		font: 700 0.6875rem / 1.2 var(--font-heading);
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--color-taupe-500);
	}

	.title {
		font: 700 clamp(1.75rem, 1.3rem + 1.6vw, 2.125rem) / 1.1 var(--font-heading);
		letter-spacing: -0.02em;
		color: var(--color-snow-50);
	}

	.line {
		font-size: 1rem;
		line-height: 1.5;
		color: var(--color-taupe-300);
	}

	.action {
		display: flex;
		align-items: center;
		gap: 1rem;
		margin-top: 1rem;
	}

	.download {
		display: inline-flex;
		align-items: center;
		gap: 0.625rem;
		min-height: 2.875rem;
		padding: 0.75rem 1.375rem;
		border-radius: 999px;
		background: var(--color-cornsilk-100);
		font: 700 0.9375rem / 1 var(--font-heading);
		color: var(--color-ink);
		transition:
			background-color 0.2s,
			transform 0.2s var(--ease-out-expo);
	}

	.download:hover {
		background: #fff;
	}

	.download:active {
		transform: scale(0.98);
	}

	.download :global(.icon) {
		width: 1rem;
		height: 1rem;
	}

	.format {
		font-size: 0.8125rem;
		color: var(--color-taupe-500);
	}

	/* ---------- Links ---------- */
	.links {
		display: grid;
		grid-template-columns: repeat(3, auto);
		justify-content: start;
		column-gap: clamp(2rem, 8vw, 5.5rem);
	}

	.column {
		display: flex;
		flex-direction: column;
		gap: 0.875rem;
	}

	.column ul {
		display: flex;
		flex-direction: column;
		gap: 0.625rem;
	}

	.column a {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		font: 600 1rem / 1.4 var(--font-heading);
		color: var(--color-snow-50);
		text-underline-offset: 0.25em;
	}

	.column a:hover {
		text-decoration: underline;
	}

	.column a[aria-current='page'] {
		color: var(--color-cornsilk-100);
	}

	.column :global(.out) {
		width: 0.875rem;
		height: 0.875rem;
		transform: rotate(-45deg);
	}

	/* ---------- Bottom row ---------- */
	.bottom {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem 1.5rem;
		margin-top: 3.5rem;
		padding-top: 1.375rem;
		border-top: 1px solid color-mix(in srgb, var(--color-snow-50) 14%, transparent);
	}

	.copyright {
		font-size: 0.875rem;
		color: var(--color-taupe-500);
	}

	.to-top {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		font: 700 0.875rem / 1 var(--font-heading);
		color: var(--color-snow-50);
	}

	.to-top:hover {
		text-decoration: underline;
		text-underline-offset: 0.25em;
	}

	.to-top :global(.up) {
		width: 0.875rem;
		height: 0.875rem;
		transform: rotate(-90deg);
	}

	.site-footer a:focus-visible {
		outline: 2px solid var(--color-sky-500);
		outline-offset: 3px;
		border-radius: 0.25rem;
	}

	/* ---------- The name across the bottom ---------- */
	.signature {
		container-type: inline-size;
		margin-top: 2.5rem;
	}

	/*
	 * Sized so the name spans the content width (--ratio is the name's width
	 * in ems), lifted past the space above the capitals, and cut just under
	 * the baseline, like a signature running off the page.
	 */
	.fit {
		--ratio: 7.87;
		--size: calc(100cqi / var(--ratio));
		height: calc(var(--size) * 0.8);
		overflow: hidden;
	}

	.fit span {
		display: block;
		margin-top: calc(var(--size) * -0.08);
		font: 700 var(--size) / 1 var(--font-heading);
		letter-spacing: -0.04em;
		white-space: nowrap;
		color: #fff;
		opacity: 0.28;
		user-select: none;
	}

	/* Drawn, not written: decoration has no contrast requirement, and this keeps checkers and readers off it. */
	.fit span::before {
		content: attr(data-name);
	}

	/* ---------- Desktop: resume left, links right ---------- */
	@media (min-width: 64rem) {
		.frame {
			padding-block: 4.5rem 0;
		}

		.top {
			flex-direction: row;
			justify-content: space-between;
			align-items: flex-start;
		}

		.resume {
			margin-top: 2.75rem;
		}

		.bottom {
			margin-top: 3.25rem;
		}
	}
</style>
