<!--
	The problem section, straight after the hero (Penpot: Pages › 02 · Problem).
	Ten problems in four groups, every one visible at a glance. From 1024px it
	is a list with the open case beside it (a highlight glides between rows, the
	case cross-fades, and it slowly auto-advances until someone takes over);
	below that it is an accordion. Sits on taupe 100, faded in from the hero's
	white, and tells the nav to tint its glass to match.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import ProblemItem from './ProblemItem.svelte';
	import { problemGroups, problemIntro, problems, type Problem } from '#lib/content/problems.ts';
	import { cycle, keyTarget } from '#lib/problems/cycle.ts';

	let { autoplayMs = 9000 }: { /** How long each case stays before the next; 0 turns auto-advance off. */ autoplayMs?: number } = $props();

	const desktopQuery = '(min-width: 64rem)';
	const groups = problemGroups.map((name) => ({
		name,
		items: problems.flatMap((problem, index) => (problem.group === name ? [{ problem, index }] : []))
	}));
	const rows = groups.length + problems.length;
	// The list wraps, so the one after the last is the first.
	const nextTitle = (index: number) => (problems[cycle(index, 1, problems.length)] as Problem).title;

	let section: HTMLElement;
	let board: HTMLElement;
	let active = $state(0);
	let autoplay = $state(true);
	let armed = $state(false);
	let revealed = $state(false);
	let inview = $state(false);
	let marker = $state<{ x: number; y: number; w: number; h: number }>();

	const isDesktop = () => matchMedia(desktopQuery).matches;

	/** Someone took over: no more auto-advance. */
	const takeOver = () => (autoplay = false);

	function select(index: number) {
		takeOver();
		// On desktop one case is always open; on smaller screens a second tap closes it.
		if (index === active) {
			if (!isDesktop()) active = -1;
			return;
		}
		active = index;
	}

	function step(delta: number) {
		takeOver();
		active = cycle(Math.max(active, 0), delta, problems.length);
		if (!isDesktop()) section.querySelector(`#problem-${active + 1}`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
	}

	/** Arrow keys, Home and End move through the rows; on desktop they open what they land on, like tabs. */
	function onkey(event: KeyboardEvent, index: number) {
		const target = keyTarget(event.key, index, problems.length);
		if (target === undefined) return;
		event.preventDefault();
		takeOver();
		if (isDesktop()) active = target;
		section.querySelector<HTMLElement>(`#problem-${target + 1}`)?.focus();
	}

	/** The progress bar of the open case filled up. */
	function onanimationend(event: AnimationEvent) {
		if (!(event.target as Element).classList.contains('fill')) return;
		active = cycle(active, 1, problems.length);
	}

	/** Lines the highlight up with the open row (desktop only; it is hidden otherwise). */
	function placeMarker() {
		const row = board?.querySelector<HTMLElement>(`#problem-${active + 1}`);
		if (!row || !isDesktop()) return;
		// Offsets, not bounding boxes, so the entrance animation's transforms don't throw it off.
		// The row sits in its (positioned) heading, which sits in the board.
		const heading = row.parentElement as HTMLElement;
		marker = { x: heading.offsetLeft + row.offsetLeft, y: heading.offsetTop + row.offsetTop, w: row.offsetWidth, h: row.offsetHeight };
	}

	$effect(() => {
		void active;
		placeMarker();
	});

	onMount(() => {
		// Already on screen (a reload mid-page): show it as it is, no entrance.
		const rect = section.getBoundingClientRect();
		if (rect.top < innerHeight * 0.85 && rect.bottom > 0) revealed = true;
		else armed = true;

		const seen = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					inview = entry.isIntersecting;
					if (entry.isIntersecting) revealed = true;
				}
			},
			{ threshold: 0.3 }
		);
		seen.observe(section);

		const resized = new ResizeObserver(placeMarker);
		resized.observe(board);

		// Growing into the desktop layout with everything closed: open the first case.
		const media = matchMedia(desktopQuery);
		const onMedia = () => {
			if (media.matches && active < 0) active = 0;
			placeMarker();
		};
		media.addEventListener('change', onMedia);

		return () => {
			seen.disconnect();
			resized.disconnect();
			media.removeEventListener('change', onMedia);
		};
	});
</script>

<section
	bind:this={section}
	id="problems"
	class="problems"
	data-surface="muted"
	data-armed={armed || undefined}
	data-revealed={revealed || undefined}
	aria-labelledby="problems-title"
>
	<div class="inner mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-[clamp(2rem,5.5vw,5rem)]">
		<header class="intro">
			<p class="kicker reveal" style:--d={0}>{problemIntro.overline}</p>
			<h2 id="problems-title" class="headline reveal" style:--d={1}>{problemIntro.headline}</h2>
			<p class="sub reveal" style:--d={2}>{problemIntro.sub}</p>
		</header>

		<div
			bind:this={board}
			class="board"
			style:--rows={rows}
			style:--autoplay-ms="{autoplayMs}ms"
			data-inview={inview || undefined}
			{onanimationend}
		>
			<span
				class="marker"
				aria-hidden="true"
				data-ready={marker ? true : undefined}
				style:--x="{marker?.x ?? 0}px"
				style:--y="{marker?.y ?? 0}px"
				style:--w="{marker?.w ?? 0}px"
				style:--h="{marker?.h ?? 0}px"
			></span>
			{#each groups as group, g (group.name)}
				<h3 class="group reveal" style:--d={3 + g}>{group.name}</h3>
				{#each group.items as { problem, index } (problem.title)}
					<ProblemItem
						{problem}
						{index}
						total={problems.length}
						open={index === active}
						next={nextTitle(index)}
						autoplay={autoplay && autoplayMs > 0}
						onselect={select}
						onstep={step}
						{onkey}
					/>
				{/each}
			{/each}
		</div>
	</div>
</section>

<style>
	/* A soft fade from the hero's white into taupe, rather than a hard line. */
	.problems {
		position: relative;
		background: linear-gradient(to bottom, var(--color-page), var(--color-taupe-100) 7.5rem);
	}

	.inner {
		display: flex;
		flex-direction: column;
		gap: 2rem;
		padding-block: 6rem 4.5rem;
	}

	.intro {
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
		max-width: 24em;
		font: 700 clamp(1.75rem, 1rem + 3.2vw, 2.25rem) / 1.12 var(--font-heading);
		letter-spacing: -0.025em;
		text-wrap: balance;
		color: var(--color-ink);
	}

	.sub {
		max-width: 58em;
		font-size: 1rem;
		line-height: 1.55;
		color: var(--color-ink-soft);
	}

	.board {
		position: relative;
		display: flex;
		flex-direction: column;
	}

	.group {
		padding-block: 1.5rem 0.25rem;
		font: 700 0.6875rem / 1.2 var(--font-heading);
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--color-ink-soft);
	}

	.group:first-of-type {
		padding-top: 0;
	}

	.marker {
		display: none;
	}

	@media (min-width: 40rem) {
		.sub {
			font-size: 1.0625rem;
		}
	}

	/* 1024px and up: fits the screen, list left and case right (520 : 700 in the design). */
	@media (min-width: 64rem) {
		.problems {
			display: flex;
			min-height: 100svh;
		}

		.inner {
			justify-content: center;
			gap: clamp(1.25rem, 3.4vh, 2.25rem);
			padding-block: 5.5rem 1.5rem;
		}

		.intro {
			gap: clamp(0.5rem, 1.3vh, 0.75rem);
		}

		.kicker {
			font-size: clamp(0.75rem, 1.45vh, 0.8125rem);
		}

		.headline {
			font-size: clamp(1.75rem, min(3.1vw, 4.9vh), 2.75rem);
			text-wrap: pretty;
		}

		.sub {
			font-size: clamp(0.9375rem, 1.9vh, 1.0625rem);
		}

		/* Rows sit on content-sized tracks; the last track soaks up any extra panel height so the list keeps its rhythm. */
		.board {
			display: grid;
			grid-template-columns: minmax(0, 520fr) minmax(0, 700fr);
			grid-template-rows: repeat(var(--rows), max-content) minmax(0, 1fr);
			column-gap: clamp(2rem, 4.2vw, 3.75rem);
		}

		.group {
			grid-column: 1;
			padding-block: clamp(0.375rem, 1.4vh, 0.75rem) 0.25rem;
		}

		.group:first-of-type {
			padding-top: 0;
		}

		/* A white pill with a brand edge that glides to the open row. */
		.marker {
			display: block;
			position: absolute;
			top: 0;
			left: 0;
			width: var(--w);
			height: var(--h);
			border-radius: 0.5rem;
			background: var(--color-page);
			opacity: 0;
			transform: translate(var(--x), var(--y));
			transition:
				transform 0.55s var(--ease-out-expo),
				height 0.55s var(--ease-out-expo),
				opacity 0.3s;
		}

		.marker::before {
			content: '';
			position: absolute;
			left: 0;
			top: 50%;
			width: 3px;
			height: 1.25rem;
			border-radius: 2px;
			background: var(--color-brand);
			transform: translateY(-50%);
		}

		.marker[data-ready] {
			opacity: 1;
		}
	}

	/* Small laptops (1024–1279px): give the panel more of the width so the cases wrap less. */
	@media (min-width: 64rem) and (max-width: 79.99rem) {
		.board {
			grid-template-columns: minmax(0, 400fr) minmax(0, 700fr);
			column-gap: 2rem;
		}
	}

	/* ---------- Entrance ---------- */
	.problems[data-armed]:not([data-revealed]) .reveal,
	.problems[data-armed]:not([data-revealed]) .marker {
		opacity: 0;
	}

	.problems[data-armed][data-revealed] .reveal {
		animation: rise 0.8s var(--ease-out-expo) calc(var(--d) * 70ms) both;
	}

	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(18px);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.reveal {
			animation: none !important;
		}

		.marker {
			transition: none;
		}
	}
</style>
