<!--
	Floating navigation. Transparent at the top of the page; it slides away
	while the page scrolls and comes back on frosted glass once it stops.
	Away from the top it also steps aside after `idleMs` with no activity, so
	the reader can focus, and returns on any scroll, pointer move, tap or key.
	Its glass takes the tint of the section beneath it (sections mark
	themselves with data-surface).
	On the landing page it fades in at the end of the intro. Below 1024px the
	links move into a menu: full screen on phones, a 500px panel on tablets.
	Colours come from --nav-fg / --nav-accent so a dark section can flip them.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import NavLabel from './NavLabel.svelte';
	import CloseIcon from '#lib/components/icons/CloseIcon.svelte';
	import DownloadIcon from '#lib/components/icons/DownloadIcon.svelte';
	import MenuIcon from '#lib/components/icons/MenuIcon.svelte';
	import logo from '#lib/assets/logo-brand.svg';
	import { navLinks, resume as siteResume, site, type Resume } from '#lib/content/site.ts';
	import { msVars } from '#lib/intro/css.ts';
	import { timeline } from '#lib/intro/timeline.ts';
	import { watchIdle } from '#lib/nav/idle.ts';
	import { watchScroll, type ScrollState } from '#lib/nav/scroll.ts';
	import { surfaceAt } from '#lib/nav/surface.ts';

	let { pathname, idleMs = 5000, resume = siteResume }: { pathname: string; idleMs?: number; resume?: Resume } = $props();

	let menu: HTMLElement | undefined = $state();
	let scroll: ScrollState = $state({ scrolling: false, atTop: true });
	let idle = $state(false);
	let surface: string | undefined = $state();
	let header: HTMLElement;

	const intro = msVars({
		't-nav': timeline.nav.start,
		'd-nav': timeline.nav.duration,
		't-nav-stagger': timeline.nav.stagger
	});

	const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

	onMount(() => {
		const stopScroll = watchScroll({
			onChange: (state) => {
				scroll = state;
				// The nav is away while the page moves, so checking once it settles is enough.
				if (!state.scrolling) surface = surfaceAt(document.querySelectorAll<HTMLElement>('[data-surface]'), header.offsetHeight / 2);
			}
		});
		const stopIdle = watchIdle({ idleMs, onChange: (value) => (idle = value) });
		return () => {
			stopScroll();
			stopIdle();
		};
	});
</script>

<header
	bind:this={header}
	class="site-nav fixed inset-x-0 top-0 z-50"
	data-scrolling={scroll.scrolling || undefined}
	data-glass={!scroll.atTop || undefined}
	data-idle={(idle && !scroll.atTop) || undefined}
	data-surface={surface}
	style={intro}
>
	<nav
		aria-label="Main"
		class="mx-auto flex h-18 max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:h-22 lg:px-[clamp(2rem,5.5vw,5rem)]"
	>
		<a href="/" class="nav-item rounded-full" style:--i={0} aria-label="{site.name}, home">
			<img src={logo} alt="" width="48" height="48" class="size-10 lg:size-12" />
		</a>

		<ul class="hidden items-center gap-8 lg:flex">
			{#each navLinks as link, i (link.href)}
				<li class="nav-item" style:--i={i + 1}>
					<a class="nav-link" href={link.href} aria-current={isCurrent(link.href) ? 'page' : undefined}>
						<NavLabel text={link.label} />
					</a>
				</li>
			{/each}
			{#if resume.href}
				<li class="nav-item" style:--i={navLinks.length + 1}>
					<a class="resume-pill" href={resume.href} download={resume.file}>
						<DownloadIcon class="size-3.5" />
						{resume.navLabel}<span class="sr-only"> (PDF)</span>
					</a>
				</li>
			{/if}
		</ul>

		<button type="button" class="nav-item icon-button grid lg:hidden" style:--i={1} popovertarget="site-menu" aria-label="Open menu">
			<MenuIcon class="size-7" />
		</button>
	</nav>
</header>

<!-- Outside the header, whose transform and backdrop filter would otherwise trap it. -->
<div id="site-menu" popover bind:this={menu} class="menu">
	<nav aria-label="Menu" class="flex h-full flex-col px-5 sm:px-8">
		<div class="flex h-18 shrink-0 items-center justify-between">
			<a href="/" class="rounded-full" aria-label="{site.name}, home" onclick={() => menu?.hidePopover()}>
				<img src={logo} alt="" width="48" height="48" class="size-10" />
			</a>
			<button type="button" class="icon-button grid" popovertarget="site-menu" popovertargetaction="hide" aria-label="Close menu">
				<CloseIcon thin class="size-7" />
			</button>
		</div>

		<ul class="flex flex-1 flex-col justify-center gap-1 pb-18">
			{#each navLinks as link, i (link.href)}
				<li class="menu-item" style:--i={i}>
					<a
						class="menu-link"
						href={link.href}
						aria-current={isCurrent(link.href) ? 'page' : undefined}
						onclick={() => menu?.hidePopover()}
					>
						<span class="menu-index" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
						<NavLabel text={link.label} />
					</a>
				</li>
			{/each}
		</ul>

		{#if resume.href}
			<a class="menu-resume" href={resume.href} download={resume.file} onclick={() => menu?.hidePopover()}>
				<DownloadIcon class="size-4" />
				{resume.label}<span class="sr-only"> (PDF)</span>
			</a>
		{/if}
	</nav>
</div>

<style>
	.site-nav {
		--nav-fg: var(--color-ink);
		--nav-accent: var(--color-brand);
		color: var(--nav-fg);
		border-bottom: 1px solid transparent;
		transition:
			transform 0.45s var(--ease-out-expo),
			background-color 0.3s ease-out,
			border-color 0.3s ease-out,
			backdrop-filter 0.3s ease-out;
	}

	/* Out of the way while the page moves, unless someone is tabbing through it. */
	.site-nav[data-scrolling]:not(:focus-within) {
		transform: translateY(-100%);
		transition-duration: 0.25s;
		transition-timing-function: ease-in;
	}

	/* Quiet for a while: drift away slowly so it doesn't pull the eye, unless it's in use. */
	.site-nav[data-idle]:not(:focus-within, :hover) {
		transform: translateY(-100%);
		transition-duration: 0.7s;
		transition-timing-function: ease-in-out;
	}

	.site-nav[data-glass] {
		background-color: color-mix(in srgb, var(--color-page) 62%, transparent);
		border-bottom-color: color-mix(in srgb, var(--color-line) 45%, transparent);
		/* Standard property only: the build adds the -webkit- prefix where needed (writing both lets the minifier drop one). */
		backdrop-filter: blur(18px) saturate(1.6);
	}

	/* Over a tinted section, the glass takes the section's colour. */
	.site-nav[data-glass][data-surface='muted'] {
		background-color: color-mix(in srgb, var(--color-taupe-100) 72%, transparent);
	}

	.site-nav[data-glass][data-surface='sky'] {
		background-color: color-mix(in srgb, var(--color-sky-100) 72%, transparent);
	}

	.site-nav[data-glass][data-surface='cornsilk'] {
		background-color: color-mix(in srgb, var(--color-cornsilk-100) 72%, transparent);
	}

	.site-nav[data-glass][data-surface='amaranth'] {
		background-color: color-mix(in srgb, var(--color-amaranth-50) 72%, transparent);
	}

	@supports not (backdrop-filter: blur(1px)) {
		.site-nav[data-glass] {
			background-color: color-mix(in srgb, var(--color-page) 94%, transparent);
		}

		.site-nav[data-glass][data-surface='muted'] {
			background-color: color-mix(in srgb, var(--color-taupe-100) 94%, transparent);
		}

		.site-nav[data-glass][data-surface='sky'] {
			background-color: color-mix(in srgb, var(--color-sky-100) 94%, transparent);
		}

		.site-nav[data-glass][data-surface='cornsilk'] {
			background-color: color-mix(in srgb, var(--color-cornsilk-100) 94%, transparent);
		}

		.site-nav[data-glass][data-surface='amaranth'] {
			background-color: color-mix(in srgb, var(--color-amaranth-50) 94%, transparent);
		}
	}

	/* Links: the weight swells on hover and stays bold on the current page; an underline draws in.
	   (Setting display here is safe: the responsive hiding is on their list.) */
	.nav-link {
		position: relative;
		display: inline-block;
		padding-block: 0.25rem;
		font: 500 0.9375rem / 1.4 var(--font-heading);
		color: var(--nav-fg);
		transition: color 0.3s ease-out;
	}

	.nav-link:hover :global(.nav-label .text),
	.nav-link[aria-current='page'] :global(.nav-label .text) {
		font-weight: 700;
	}

	.nav-link[aria-current='page'] {
		color: var(--nav-accent);
	}

	.nav-link::after {
		content: '';
		position: absolute;
		inset-inline: 0;
		bottom: -0.125rem;
		height: 1.5px;
		background: var(--nav-accent);
		transform: scaleX(0);
		transform-origin: right;
		transition: transform 0.4s var(--ease-out-expo);
	}

	.nav-link:hover::after,
	.nav-link[aria-current='page']::after {
		transform: scaleX(1);
		transform-origin: left;
	}

	/* The resume: an outlined pill after the links. */
	.resume-pill {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.5rem 1rem;
		border: 1.25px solid var(--nav-fg);
		border-radius: 999px;
		font: 700 0.875rem / 1 var(--font-heading);
		color: var(--nav-fg);
		transition:
			background-color 0.2s ease-out,
			color 0.2s ease-out;
	}

	.resume-pill:hover {
		background: var(--nav-fg);
		color: var(--color-page);
	}

	/* The resume in the phone menu: full width at the bottom. */
	.menu-resume {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.625rem;
		margin-bottom: max(1.5rem, env(safe-area-inset-bottom));
		padding: 1rem;
		border-radius: 999px;
		background: var(--color-ink);
		font: 700 1rem / 1 var(--font-heading);
		color: var(--color-page);
	}

	/* No display here: Tailwind's lg:hidden must win (utilities sit in a lower cascade layer). */
	.icon-button {
		place-items: center;
		width: 2.75rem;
		height: 2.75rem;
		margin-inline-end: -0.5rem;
		border-radius: 999px;
		color: var(--nav-fg);
		transition: background-color 0.2s ease-out;
	}

	.icon-button:hover {
		background: color-mix(in srgb, var(--color-scrim) 6%, transparent);
	}

	/* The menu: slides in from the right. Full screen on phones, a 500px panel from 640px. */
	.menu {
		inset: 0 0 0 auto;
		width: 100%;
		max-width: none;
		height: 100dvh;
		max-height: none;
		margin: 0;
		padding: 0;
		border: 0;
		background: var(--color-page);
		color: var(--color-ink);
		transform: translateX(100%);
		transition:
			transform 0.5s var(--ease-out-expo),
			overlay 0.5s allow-discrete,
			display 0.5s allow-discrete;
	}

	.menu:popover-open {
		transform: none;
	}

	.menu::backdrop {
		background: transparent;
		transition:
			background-color 0.4s ease-out,
			overlay 0.5s allow-discrete,
			display 0.5s allow-discrete;
	}

	.menu:popover-open::backdrop {
		background: color-mix(in srgb, var(--color-scrim) 40%, transparent);
	}

	@starting-style {
		.menu:popover-open {
			transform: translateX(100%);
		}

		.menu:popover-open::backdrop {
			background: transparent;
		}
	}

	@media (min-width: 640px) {
		.menu {
			width: min(100%, 500px);
			box-shadow: -32px 0 64px -32px color-mix(in srgb, var(--color-scrim) 35%, transparent);
		}
	}

	.menu-link {
		display: flex;
		align-items: baseline;
		gap: 1rem;
		padding-block: 0.375rem;
		font: 300 clamp(2.25rem, 9vw, 3rem) / 1.15 var(--font-heading);
		letter-spacing: -0.02em;
		color: var(--color-ink);
		transition: color 0.3s ease-out;
		--nav-label-bold: 600;
	}

	.menu-link:hover :global(.nav-label .text),
	.menu-link[aria-current='page'] :global(.nav-label .text) {
		font-weight: 600;
	}

	.menu-link[aria-current='page'] {
		color: var(--color-brand);
	}

	.menu-index {
		min-width: 1.75rem;
		font: 600 0.75rem / 1 var(--font-heading);
		letter-spacing: 0.08em;
		color: var(--color-ink-muted);
	}

	.menu-link[aria-current='page'] .menu-index {
		color: var(--color-brand);
	}

	@media (prefers-reduced-motion: no-preference) {
		:global(html:not([data-intro='seen']):has([data-hero])) .nav-item {
			animation: nav-in var(--d-nav) var(--ease-out-expo) calc(var(--t-nav) + var(--i) * var(--t-nav-stagger)) both;
		}

		.menu:popover-open .menu-item {
			animation: menu-item-in 0.6s var(--ease-out-expo) calc(120ms + var(--i) * 45ms) both;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.site-nav,
		.menu,
		.menu::backdrop {
			transition: none;
		}

		.site-nav[data-scrolling]:not(:focus-within),
		.site-nav[data-idle]:not(:focus-within, :hover) {
			transform: none;
		}
	}

	@keyframes nav-in {
		from {
			opacity: 0;
			transform: translateY(-10px);
		}
	}

	@keyframes menu-item-in {
		from {
			opacity: 0;
			transform: translateX(32px);
		}
	}
</style>
