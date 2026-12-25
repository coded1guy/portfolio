<!--
	Floating, transparent navigation. On the landing page it fades in at the
	end of the intro. Colours come from --nav-fg / --nav-accent so a dark
	section can flip them later.
-->
<script lang="ts">
	import logo from '#lib/assets/logo-brand.svg';
	import { navLinks, site } from '#lib/content/site.ts';
	import { msVars } from '#lib/intro/css.ts';
	import { timeline } from '#lib/intro/timeline.ts';

	let { pathname }: { pathname: string } = $props();

	let menu: HTMLElement | undefined = $state();

	const intro = msVars({
		't-nav': timeline.nav.start,
		'd-nav': timeline.nav.duration,
		't-nav-stagger': timeline.nav.stagger
	});

	const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
</script>

<header class="site-nav fixed inset-x-0 top-0 z-50" style={intro}>
	<nav
		aria-label="Main"
		class="mx-auto flex h-20 max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:h-24 lg:px-[clamp(2rem,5.5vw,5rem)]"
	>
		<a href="/" class="nav-item rounded-full" style:--i={0} aria-label="{site.name}, home">
			<img src={logo} alt="" width="48" height="48" class="size-10 lg:size-12" />
		</a>

		<ul class="hidden items-center gap-9 md:flex">
			{#each navLinks as link, i (link.href)}
				<li class="nav-item" style:--i={i + 1}>
					<a class="nav-link" href={link.href} aria-current={isCurrent(link.href) ? 'page' : undefined}>
						{link.label}
					</a>
				</li>
			{/each}
		</ul>

		<button type="button" class="nav-item menu-button md:hidden" style:--i={1} popovertarget="site-menu">
			Menu
		</button>
	</nav>

	<div id="site-menu" popover bind:this={menu} class="menu md:hidden">
		<ul class="flex flex-col">
			{#each navLinks as link (link.href)}
				<li>
					<a
						class="menu-link"
						href={link.href}
						aria-current={isCurrent(link.href) ? 'page' : undefined}
						onclick={() => menu?.hidePopover()}
					>
						{link.label}
					</a>
				</li>
			{/each}
		</ul>
	</div>
</header>

<style>
	.site-nav {
		--nav-fg: var(--color-ink);
		--nav-accent: var(--color-brand);
		color: var(--nav-fg);
	}

	.nav-link,
	.menu-button {
		position: relative;
		padding-block: 0.25rem;
		font: 600 0.875rem / 1.43 var(--font-heading);
		color: var(--nav-fg);
	}

	/* Underline that draws in from the left on hover and stays on the current page. */
	.nav-link {
		display: inline-block;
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

	.menu-button {
		padding: 0.5rem 1rem;
		border: 1px solid var(--color-line);
		border-radius: 999px;
	}

	.menu {
		inset: 4.5rem 1.25rem auto auto;
		margin: 0;
		min-width: 12rem;
		padding: 0.5rem;
		border: 1px solid var(--color-line);
		border-radius: 1rem;
		background: var(--color-page);
		color: var(--color-ink);
		box-shadow: 0 24px 48px -24px rgb(31 32 31 / 0.35);
		opacity: 0;
		transform: translateY(-8px) scale(0.98);
		transform-origin: top right;
		transition:
			opacity 0.2s ease-out,
			transform 0.3s var(--ease-out-expo),
			overlay 0.3s allow-discrete,
			display 0.3s allow-discrete;
	}

	.menu:popover-open {
		opacity: 1;
		transform: none;
	}

	@starting-style {
		.menu:popover-open {
			opacity: 0;
			transform: translateY(-8px) scale(0.98);
		}
	}

	.menu-link {
		display: block;
		padding: 0.75rem 1rem;
		border-radius: 0.625rem;
		font: 600 1rem / 1.4 var(--font-heading);
	}

	.menu-link:hover,
	.menu-link[aria-current='page'] {
		background: var(--color-taupe-100);
		color: var(--nav-accent);
	}

	@media (prefers-reduced-motion: no-preference) {
		:global(html:not([data-intro='seen']):has([data-hero])) .nav-item {
			animation: nav-in var(--d-nav) var(--ease-out-expo) calc(var(--t-nav) + var(--i) * var(--t-nav-stagger)) both;
		}
	}

	@keyframes nav-in {
		from {
			opacity: 0;
			transform: translateY(-10px);
		}
	}
</style>
