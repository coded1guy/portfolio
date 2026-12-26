<!--
	The services section, after the problem section (Penpot: Pages › 03 · Services).
	Six cards, each with one proof line; a card opens the service in a lightbox
	with what you get and the work that backs it up. Three by two from 1024px
	(fitted to the screen), two columns on tablets, one on phones. Sits on sky
	100, a clear change from the problem section's taupe, and tells the nav to
	tint its glass to match.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import ArrowIcon from '#lib/components/icons/ArrowIcon.svelte';
	import ServiceDialog from './ServiceDialog.svelte';
	import { services, servicesIntro } from '#lib/content/services.ts';

	let section: HTMLElement;
	let dialog: ReturnType<typeof ServiceDialog> | undefined = $state();
	let armed = $state(false);
	let revealed = $state(false);

	const pad = (n: number) => String(n + 1).padStart(2, '0');

	onMount(() => {
		// Already on screen (a reload mid-page): show it as it is, no entrance.
		const rect = section.getBoundingClientRect();
		if (rect.top < innerHeight * 0.85 && rect.bottom > 0) revealed = true;
		else armed = true;

		const seen = new IntersectionObserver(
			(entries) => {
				if (entries.some((entry) => entry.isIntersecting)) {
					revealed = true;
					seen.disconnect();
				}
			},
			{ threshold: 0.2 }
		);
		seen.observe(section);
		return () => seen.disconnect();
	});
</script>

<section
	bind:this={section}
	id="services"
	class="services"
	data-surface="sky"
	data-armed={armed || undefined}
	data-revealed={revealed || undefined}
	aria-labelledby="services-title"
>
	<div class="inner mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-[clamp(2rem,5.5vw,5rem)]">
		<header class="intro">
			<div class="intro-main">
				<p class="kicker reveal" style:--d={0}>{servicesIntro.overline}</p>
				<h2 id="services-title" class="headline reveal" style:--d={1}>{servicesIntro.headline}</h2>
			</div>
			<p class="sub reveal" style:--d={2}>{servicesIntro.sub}</p>
		</header>

		<ul class="grid">
			{#each services as service, i (service.title)}
				<li class="cell" style:--d={3 + i}>
					<button
						type="button"
						class="card"
						id="service-card-{i + 1}"
						aria-haspopup="dialog"
						aria-controls="service-dialog"
						aria-labelledby="service-card-{i + 1}-title"
						aria-describedby="service-card-{i + 1}-proof"
						onclick={() => dialog?.show(i)}
					>
						<span class="top">
							<span class="num" data-tint={service.tint}>{pad(i)}</span>
							<ArrowIcon class="cue size-[1.125rem]" />
						</span>
						<span class="title" id="service-card-{i + 1}-title">{service.title}</span>
						<span class="line">{service.line}</span>
						<span class="proof" id="service-card-{i + 1}-proof">
							<span class="stat">{service.stat}</span>
							<span class="context">{service.context}</span>
						</span>
					</button>
				</li>
			{/each}
		</ul>
	</div>
</section>

<ServiceDialog bind:this={dialog} />

<style>
	/* A hard change of colour: a new section starts here. */
	.services {
		position: relative;
		background: var(--color-sky-100);
	}

	.inner {
		display: flex;
		flex-direction: column;
		gap: 2rem;
		padding-block: 5rem;
	}

	.intro {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.intro-main {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.kicker {
		font: 700 0.75rem / 1.2 var(--font-heading);
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--color-brand);
	}

	.headline {
		font: 700 clamp(2rem, 1.2rem + 3.6vw, 2.75rem) / 1.08 var(--font-heading);
		letter-spacing: -0.03em;
		text-wrap: balance;
		color: var(--color-ink);
	}

	.sub {
		max-width: 34em;
		font-size: 1rem;
		line-height: 1.6;
		color: var(--color-ink-soft);
	}

	.grid {
		display: grid;
		gap: 0.875rem;
	}

	.cell {
		display: flex;
	}

	/* The whole card is the button. */
	.card {
		position: relative;
		display: flex;
		flex-direction: column;
		width: 100%;
		padding: 1.25rem 1.25rem 1.125rem;
		border: 1px solid color-mix(in srgb, var(--color-line) 80%, transparent);
		border-radius: 1.25rem;
		background: #fff;
		text-align: left;
		cursor: pointer;
		transition:
			transform 0.45s var(--ease-out-expo),
			box-shadow 0.45s var(--ease-out-expo),
			border-color 0.25s;
	}

	.card:hover {
		transform: translateY(-4px);
		border-color: var(--color-brand);
		box-shadow: 0 18px 40px -24px rgb(31 32 31 / 0.35);
	}

	.card:active {
		transform: translateY(-1px) scale(0.99);
		transition-duration: 0.15s;
	}

	.top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 0.875rem;
	}

	.num {
		padding: 0.3125rem 0.625rem;
		border-radius: 0.625rem;
		font: 700 0.8125rem / 1.2 var(--font-heading);
		color: var(--color-ink);
	}

	.num[data-tint='amaranth'] {
		background: var(--color-amaranth-50);
	}
	.num[data-tint='cornsilk'] {
		background: var(--color-cornsilk-100);
	}
	.num[data-tint='sky'] {
		background: var(--color-sky-100);
	}
	.num[data-tint='mint'] {
		background: var(--color-mint-100);
	}
	.num[data-tint='taupe'] {
		background: var(--color-taupe-100);
	}
	.num[data-tint='cream'] {
		background: var(--color-cream-100);
	}

	.card :global(.cue) {
		color: var(--color-ink-muted);
		transition:
			transform 0.45s var(--ease-out-expo),
			color 0.25s;
	}

	.card:hover :global(.cue) {
		color: var(--color-brand);
		transform: translateX(4px);
	}

	.title {
		font: 700 1.1875rem / 1.25 var(--font-heading);
		letter-spacing: -0.01em;
		color: var(--color-ink);
	}

	.line {
		margin-top: 0.375rem;
		font-size: 0.9375rem;
		line-height: 1.5;
		color: var(--color-ink-soft);
	}

	.proof {
		display: flex;
		flex-direction: column;
		gap: 0.125rem;
		margin-top: 1rem;
		padding-top: 0.75rem;
		border-top: 1px solid var(--color-line);
	}

	.stat {
		font: 700 1.0625rem / 1.3 var(--font-heading);
		color: var(--color-ink);
		transition: color 0.25s;
	}

	.card:hover .stat {
		color: var(--color-brand);
	}

	.context {
		font-size: 0.8125rem;
		line-height: 1.4;
		color: var(--color-ink-soft);
	}

	/* Tablets: two columns, proof pinned to the foot so the rows line up. */
	@media (min-width: 40rem) {
		.grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 1rem;
		}

		.proof {
			margin-top: auto;
		}

		.line {
			margin-bottom: 1rem;
		}

		.sub {
			font-size: 1.0625rem;
		}
	}

	/* 1024px and up: three by two, fitted to the screen, the sub beside the headline. */
	@media (min-width: 64rem) {
		.services {
			display: flex;
			min-height: 100svh;
		}

		.inner {
			justify-content: center;
			gap: clamp(1.25rem, 4.4vh, 2.75rem);
			padding-block: 5.5rem 1.5rem;
		}

		.intro {
			flex-direction: row;
			align-items: flex-end;
			justify-content: space-between;
			gap: 3rem;
		}

		.intro-main {
			gap: clamp(0.5rem, 1.3vh, 0.75rem);
		}

		.kicker {
			font-size: clamp(0.75rem, 1.45vh, 0.8125rem);
		}

		.headline {
			font-size: clamp(2.25rem, min(3.9vw, 6.2vh), 3.5rem);
			white-space: nowrap;
		}

		.sub {
			max-width: 27em;
			font-size: clamp(0.9375rem, 1.9vh, 1.0625rem);
		}

		.grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			gap: clamp(0.75rem, 2.2vh, 1.25rem);
		}

		.card {
			padding: clamp(1rem, 2.9vh, 1.75rem) clamp(1.125rem, 2vw, 1.75rem) clamp(0.875rem, 2.6vh, 1.5rem);
		}

		.top {
			margin-bottom: clamp(0.5rem, 1.6vh, 1rem);
		}

		.title {
			font-size: clamp(1.0625rem, min(1.5vw, 2.35vh), 1.3125rem);
		}

		.line {
			font-size: clamp(0.875rem, 1.7vh, 0.9375rem);
			margin-bottom: clamp(0.75rem, 2.2vh, 1.25rem);
		}

		.stat {
			font-size: clamp(0.9375rem, 2vh, 1.125rem);
		}
	}

	/* ---------- Entrance: the header rises, then the cards, one after another ---------- */
	.services[data-armed]:not([data-revealed]) .reveal,
	.services[data-armed]:not([data-revealed]) .cell {
		opacity: 0;
	}

	.services[data-armed][data-revealed] .reveal,
	.services[data-armed][data-revealed] .cell {
		animation: services-rise 0.8s var(--ease-out-expo) calc(var(--d) * 70ms) both;
	}

	@keyframes services-rise {
		from {
			opacity: 0;
			transform: translateY(22px);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.reveal,
		.cell {
			animation: none !important;
		}

		.card,
		.card :global(.cue) {
			transition: none;
		}

		.card:hover,
		.card:hover :global(.cue) {
			transform: none;
		}
	}
</style>
