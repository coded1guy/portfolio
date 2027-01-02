<!--
	The experience section, after the booking aside (Penpot: Pages › 06 · Experience).
	A rail of roles, earliest to latest, and a card for the active one: what I
	handled, the impact, the skills; under it, a band of things along the way,
	key words picked out. From 1024px the section is pinned and
	scrolling walks the rail (the arrow keys, the buttons and the stops do too,
	by scrolling the page to that stop); the rail slides so the active stop sits a
	third of the way in, and runs off both edges under a fade. Below 1024px it is
	not pinned: the rail scrolls sideways and the stops are tapped. The stops are
	tabs and the card is their panel. On the page background with a pink card, so
	it reads apart from the deeper pink booking aside above.
-->
<script lang="ts">
	import { onMount, tick } from 'svelte';
	import ArrowIcon from '#lib/components/icons/ArrowIcon.svelte';
	import { alongTheWay, experienceIntro, stops, type Stop } from '#lib/content/experience.ts';
	import { progressOf, railKey, railOffset, scrollFor, stopAt } from '#lib/experience/walk.ts';

	const count = stops.length;
	const desktopQuery = '(min-width: 64rem)';
	const pad = (n: number) => String(n + 1).padStart(2, '0');

	let section: HTMLElement;
	/** The part of the section the stage stays pinned through. */
	let pin: HTMLElement;
	let view: HTMLElement;
	let rail: HTMLElement;
	let card: HTMLElement;
	let active = $state(0);
	let dir = $state<'next' | 'prev'>('next');
	let pinned = $state(false);
	let armed = $state(false);
	let revealed = $state(false);
	let offset = $state(0);
	let fill = $state(0);
	let first = $state(0);
	let caret = $state(0);

	const stop = $derived(stops[active] as Stop);
	/** Each along-the-way label split around its key phrase: before, key, after. */
	const along = alongTheWay.map((item) => ({ value: item.value, parts: item.label.split('*') }));

	/** While the page scrolls to a chosen stop, keep that stop rather than the ones it passes. */
	let heading: { index: number; until: number } | undefined;

	const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
	const stopEl = (index: number) => rail?.querySelector<HTMLElement>(`#stop-${index + 1}`);

	function setActive(index: number) {
		if (index === active) return;
		dir = index > active ? 'next' : 'prev';
		active = index;
	}

	/** Lines up the rail's slide, its filled part and the card's caret with the active stop. */
	function measure() {
		const el = stopEl(active);
		const firstEl = stopEl(0);
		if (!el || !firstEl || !view || !card) return;
		// The middle of a stop's dot, from the rail's left edge (the dot box is 28px wide).
		const dot = (node: HTMLElement) => node.offsetLeft + (node.querySelector<HTMLElement>('.dot')?.offsetLeft ?? 0) + 14;
		first = dot(firstEl);
		fill = dot(el) - first;
		offset = pinned ? railOffset(el.offsetLeft, view.clientWidth) : 0;
		caret = view.getBoundingClientRect().left + dot(el) - offset - card.getBoundingClientRect().left;
	}

	$effect(() => {
		void active;
		void pinned;
		measure();
	});

	/** Pinned: the scroll position picks the stop. */
	function onscroll() {
		if (!pinned) return;
		const rect = pin.getBoundingClientRect();
		const index = stopAt(progressOf(rect.top, rect.height, innerHeight), count);
		// Heading somewhere: hold the chosen stop until the page gets there,
		// stops scrolling, or the safety limit runs out. A slow smooth scroll
		// would otherwise flip the card back to the stops it passes.
		if (heading) {
			if (index !== heading.index && performance.now() < heading.until) return;
			heading = undefined;
		}
		setActive(index);
	}

	/** Goes to a stop: pinned, by scrolling the page there; otherwise straight away, scrolling the rail to it. */
	function go(index: number) {
		const target = Math.min(Math.max(index, 0), count - 1);
		setActive(target);
		const behavior = reduced() ? 'instant' : 'smooth';
		if (pinned) {
			const rect = pin.getBoundingClientRect();
			heading = { index: target, until: performance.now() + 3000 };
			window.scrollTo({ top: scrollFor(target, count, rect.top + scrollY, rect.height, innerHeight), behavior });
		} else {
			const el = stopEl(target);
			if (el) view.scrollTo({ left: el.offsetLeft - parseFloat(getComputedStyle(rail).paddingLeft), behavior });
		}
	}

	async function onkey(event: KeyboardEvent, index: number) {
		const target = railKey(event.key, index, count);
		if (target === undefined) return;
		event.preventDefault();
		go(target);
		await tick();
		stopEl(target)?.focus({ preventScroll: true });
	}

	/** Pinned and filling the screen: the left and right arrow keys walk the rail from anywhere on the page. */
	function onwindowkey(event: KeyboardEvent) {
		if (!pinned || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
		if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
		const target = event.target as HTMLElement | null;
		if (target?.closest('input, textarea, select, [contenteditable], dialog')) return;
		const rect = pin.getBoundingClientRect();
		if (rect.top > 1 || rect.bottom < innerHeight - 1) return;
		event.preventDefault();
		go(active + (event.key === 'ArrowRight' ? 1 : -1));
	}

	onMount(() => {
		const media = matchMedia(desktopQuery);
		const onMedia = () => {
			pinned = media.matches;
			onscroll();
			measure();
		};
		onMedia();
		media.addEventListener('change', onMedia);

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
			{ threshold: 0.15 }
		);
		seen.observe(section);

		const resized = new ResizeObserver(measure);
		resized.observe(view);

		let frame = 0;
		const onScroll = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(onscroll);
		};
		addEventListener('scroll', onScroll, { passive: true });
		const onScrollEnd = () => {
			heading = undefined;
			onscroll();
		};
		addEventListener('scrollend', onScrollEnd);

		return () => {
			media.removeEventListener('change', onMedia);
			seen.disconnect();
			resized.disconnect();
			cancelAnimationFrame(frame);
			removeEventListener('scroll', onScroll);
			removeEventListener('scrollend', onScrollEnd);
		};
	});
</script>

<svelte:window onkeydown={onwindowkey} />

<section
	bind:this={section}
	id="experience"
	class="experience"
	data-surface="page"
	data-pinned={pinned || undefined}
	data-armed={armed || undefined}
	data-revealed={revealed || undefined}
	style:--count={count}
	aria-labelledby="experience-title"
>
	<div bind:this={pin} class="pin">
		<div class="stage">
			<div class="inner head mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-[clamp(2rem,5.5vw,5rem)]">
				<div class="intro">
					<p class="kicker reveal" style:--d={0}>{experienceIntro.overline}</p>
					<h2 id="experience-title" class="headline reveal" style:--d={1}>{experienceIntro.headline}</h2>
					<p class="sub reveal" style:--d={2}>{experienceIntro.sub}</p>
				</div>
			</div>

			<div class="rail-row">
				<div class="controls reveal" style:--d={3}>
					<p class="counter" aria-hidden="true">{pad(active)} / {pad(count - 1)}</p>
					<button type="button" class="step prev" aria-label="Previous role" disabled={active === 0} onclick={() => go(active - 1)}>
						<ArrowIcon class="h-[1.125rem] w-[1.125rem]" back />
					</button>
					<button type="button" class="step next" aria-label="Next role" disabled={active === count - 1} onclick={() => go(active + 1)}>
						<ArrowIcon class="h-[1.125rem] w-[1.125rem]" />
					</button>
					<p class="hint">{pinned ? 'Scroll, or use the arrow keys' : 'Swipe, or use the buttons'}</p>
				</div>
				<div bind:this={view} class="view reveal" style:--d={3}>
					<div
						bind:this={rail}
						class="rail"
						role="tablist"
						aria-label="Roles, earliest to latest"
						style:--offset="{offset}px"
						style:--first="{first}px"
						style:--fill="{fill}px"
					>
						<span class="track" aria-hidden="true"></span>
						<span class="filled" aria-hidden="true"></span>
						{#each stops as item, i (item.org)}
							<button
								type="button"
								role="tab"
								id="stop-{i + 1}"
								class="stop"
								aria-selected={i === active}
								aria-controls="experience-panel"
								tabindex={i === active ? 0 : -1}
								data-state={i === active ? 'active' : i < active ? 'past' : 'next'}
								onclick={() => go(i)}
								onkeydown={(event) => onkey(event, i)}
							>
								<span class="date">
									{item.start}
									{#if item.now}<span class="now">Now</span>{/if}
								</span>
								<span class="org">{item.org}</span>
								<span class="role">{item.role}</span>
								<span class="dot" aria-hidden="true"></span>
							</button>
						{/each}
					</div>
			</div>
			</div>

			<div class="inner body mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-[clamp(2rem,5.5vw,5rem)]">
				<div
					bind:this={card}
					id="experience-panel"
					class="card reveal"
					style:--d={4}
					style:--caret="{caret}px"
					role="tabpanel"
					aria-labelledby="stop-{active + 1}"
					tabindex="0"
				>
					<span class="caret" aria-hidden="true"></span>
					{#key active}
						<div class="swap" data-dir={dir}>
							<div class="left">
								<div class="heading">
									<p class="span">{stop.span}</p>
									<h3 class="summary">{stop.summary}</h3>
								</div>
								<div class="part handled-part">
									<h4 class="label">What I handled</h4>
									<ul class="handled">
										{#each stop.handled as line (line)}
											<li>{line}</li>
										{/each}
									</ul>
								</div>
								<div class="part skills-part">
									<h4 class="label">Skills</h4>
									<ul class="skills">
										{#each stop.skills as skill (skill)}
											<li>{skill}</li>
										{/each}
									</ul>
								</div>
							</div>
							<div class="right part">
								<h4 class="label">Impact</h4>
								<ul class="tiles" data-count={stop.impact.length}>
									{#each stop.impact as tile (tile.value)}
										<li class="tile" data-kind={tile.kind} data-long={tile.value.length > 10 || undefined}>
											<span class="value">{tile.value}</span>
											<span class="what">{tile.label}</span>
										</li>
									{/each}
								</ul>
								{#if stop.note}<p class="note">{stop.note}</p>{/if}
							</div>
						</div>
					{/key}
				</div>
			</div>
		</div>
	</div>

	<div class="inner after mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-[clamp(2rem,5.5vw,5rem)]">
		<div class="along">
			<h3>Along the way</h3>
			<ul>
				{#each along as item (item.value)}
					<li>
						<span class="value">{item.value}</span>
						<span class="what">{item.parts[0]}<b>{item.parts[1]}</b>{item.parts[2]}</span>
					</li>
				{/each}
			</ul>
		</div>
	</div>
</section>

<style>
	/* The page background, with the pink in the card: apart from the deeper pink aside above. */
	.experience {
		position: relative;
		background: var(--color-page);
	}

	.stage {
		display: flex;
		flex-direction: column;
		padding-block: 5rem 2.5rem;
	}

	.after {
		padding-block: 1rem 4.5rem;
	}

	.head {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}

	.intro {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.kicker,
	.along h3 {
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
		max-width: 40em;
		font-size: 1rem;
		line-height: 1.6;
		color: var(--color-ink-soft);
	}

	/* ---------- Controls ---------- */
	.controls {
		display: grid;
		margin-top: 1.5rem;
		padding-inline: 1.25rem;
		grid-template-columns: auto 1fr auto auto;
		grid-template-areas: 'counter hint prev next';
		align-items: center;
		column-gap: 0.625rem;
	}

	.counter {
		grid-area: counter;
		font: 700 0.875rem / 1 var(--font-heading);
		font-variant-numeric: tabular-nums;
		color: var(--color-ink);
	}

	.hint {
		grid-area: hint;
		font-size: 0.8125rem;
		color: var(--color-ink-soft);
	}

	.step {
		display: grid;
		place-items: center;
		width: 2.75rem;
		height: 2.75rem;
		border-radius: 999px;
		transition:
			transform 0.3s var(--ease-out-expo),
			background-color 0.2s,
			opacity 0.2s;
	}

	.prev {
		grid-area: prev;
		border: 1px solid var(--color-line);
		background: #fff;
		color: var(--color-ink);
	}

	.next {
		grid-area: next;
		background: var(--color-ink);
		color: var(--color-page);
	}

	.step:hover:not(:disabled) {
		transform: translateY(-2px);
	}

	.step:disabled {
		opacity: 0.35;
	}

	/* ---------- Rail ---------- */
	/* Padded top and bottom so the active stop's halo isn't clipped. */
	.view {
		margin-top: 1rem;
		padding-block: 0.75rem;
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		scrollbar-width: none;
		/* Soft edges where the rail runs off screen. */
		mask-image: linear-gradient(to right, transparent, #000 1.25rem, #000 calc(100% - 3rem), transparent);
	}

	.view::-webkit-scrollbar {
		display: none;
	}

	.rail {
		position: relative;
		display: flex;
		width: max-content;
		padding-inline: 1.25rem 3rem;
	}

	.track,
	.filled {
		position: absolute;
		bottom: calc(0.375rem + 14px);
		left: var(--first);
		height: 2px;
		pointer-events: none;
	}

	.track {
		right: 0;
		background: var(--color-line);
	}

	.filled {
		width: var(--fill);
		height: 4px;
		margin-bottom: -1px;
		background: var(--color-brand);
		transition: width 0.6s var(--ease-out-expo);
	}

	.stop {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.25rem;
		width: 13.5rem;
		padding: 0.25rem 1rem calc(0.375rem + 28px + 1rem) 0;
		text-align: left;
		scroll-snap-align: start;
		scroll-margin-left: 1.25rem;
	}

	.date {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font: 700 0.6875rem / 1.2 var(--font-heading);
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--color-ink-muted);
	}

	.now {
		font-size: 0.625rem;
		letter-spacing: 0.12em;
		color: var(--color-brand);
	}

	.org {
		font: 700 1.125rem / 1.2 var(--font-heading);
		letter-spacing: -0.01em;
		color: var(--color-ink);
		transition: color 0.3s;
	}

	.role {
		font-size: 0.8125rem;
		line-height: 1.35;
		color: var(--color-ink-soft);
	}

	.stop[data-state='next'] .org {
		color: var(--color-ink-soft);
	}

	.stop[data-state='active'] .date,
	.stop[data-state='active'] .org {
		color: var(--color-brand);
	}

	.stop:hover .org {
		color: var(--color-brand-hover);
	}

	/* A 28px box on the line for every stop; the circle inside it grows for the active one. */
	.dot {
		position: absolute;
		bottom: 0.375rem;
		left: 0;
		width: 28px;
		height: 28px;
	}

	.dot::before {
		content: '';
		position: absolute;
		inset: 0;
		margin: auto;
		width: 16px;
		height: 16px;
		border: 2px solid var(--color-ink-muted);
		border-radius: 50%;
		background: var(--color-page);
		transition:
			width 0.35s var(--ease-out-expo),
			height 0.35s var(--ease-out-expo),
			background-color 0.3s,
			border-color 0.3s,
			box-shadow 0.35s var(--ease-out-expo);
	}

	.stop[data-state='past'] .dot::before {
		border-color: var(--color-ink);
		background: var(--color-ink);
	}

	.stop[data-state='active'] .dot::before {
		width: 28px;
		height: 28px;
		border-color: var(--color-brand);
		background: var(--color-brand);
		box-shadow: 0 0 0 8px var(--color-amaranth-50);
	}

	/* ---------- Card ---------- */
	.body {
		margin-top: -0.25rem;
	}

	.card {
		position: relative;
		padding: 1.5rem 1.25rem;
		border-radius: 1.375rem;
		background: var(--color-amaranth-50);
	}

	.caret {
		display: none;
	}

	/* Below 1024px the card is one column: what I handled, then impact, then skills. */
	.swap > .left {
		display: contents;
	}

	.handled-part {
		order: 1;
	}

	.right {
		order: 2;
	}

	.skills-part {
		order: 3;
	}

	.swap,
	.left {
		display: flex;
		flex-direction: column;
		gap: 1.375rem;
	}

	.heading,
	.part {
		display: flex;
		flex-direction: column;
		gap: 0.625rem;
	}

	.span {
		font: 700 0.6875rem / 1.3 var(--font-heading);
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--color-brand);
	}

	.summary {
		max-width: 22em;
		font: 700 1.3125rem / 1.2 var(--font-heading);
		letter-spacing: -0.02em;
		text-wrap: pretty;
		color: var(--color-ink);
	}

	.label {
		font: 700 0.6875rem / 1.2 var(--font-heading);
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--color-ink-soft);
	}

	.handled {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.handled li {
		position: relative;
		max-width: 36em;
		padding-left: 1.5rem;
		font-size: 0.9375rem;
		line-height: 1.5;
		color: var(--color-ink);
	}

	.handled li::before {
		content: '';
		position: absolute;
		top: 0.7em;
		left: 0;
		width: 0.875rem;
		height: 2px;
		background: var(--color-brand);
	}

	.skills {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	.skills li {
		padding: 0.375rem 0.75rem;
		border-radius: 999px;
		background: #fff;
		font: 700 0.8125rem / 1.2 var(--font-heading);
		color: var(--color-ink);
	}

	.tiles {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(9.25rem, 1fr));
		gap: 0.625rem;
	}

	.tile {
		display: flex;
		flex-direction: column;
		gap: 0.375rem;
		min-height: 6.75rem;
		padding: 0.875rem;
		border-radius: 1rem;
		background: #fff;
	}

	.tile .value {
		font: 700 1.625rem / 1.1 var(--font-heading);
		letter-spacing: -0.02em;
		color: var(--color-ink);
	}

	.tile[data-long] .value {
		font-size: 1.25rem;
	}

	.tile[data-kind='words'] .value {
		font-size: 1.0625rem;
		letter-spacing: -0.01em;
		color: var(--color-brand);
	}

	.tile .what {
		font-size: 0.8125rem;
		line-height: 1.4;
		color: var(--color-ink-soft);
	}

	.note {
		font-size: 0.75rem;
		color: var(--color-ink-soft);
	}

	/* ---------- Along the way: big figures, the key words in the brand colour ---------- */
	.along {
		display: grid;
		gap: 1.25rem;
	}

	.along ul {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1.75rem clamp(1.25rem, 3vw, 3rem);
	}

	.along li {
		display: grid;
		align-content: start;
		gap: 0.5rem;
		padding-top: 1rem;
		border-top: 1px solid var(--color-line);
	}

	.along .value {
		font: 700 clamp(1.625rem, 3vw, 2.75rem) / 1.05 var(--font-heading);
		letter-spacing: -0.03em;
		color: var(--color-ink);
	}

	.along .what {
		font-size: clamp(1rem, 0.9rem + 0.3vw, 1.125rem);
		line-height: 1.45;
		color: var(--color-ink-soft);
	}

	.along :global(b) {
		color: var(--color-brand);
	}

	/* Tablets: four tiles across. */
	@media (min-width: 40rem) {
		.rail {
			padding-inline: 2rem 3rem;
		}

		.controls {
			padding-inline: 2rem;
		}

		.stop {
			scroll-margin-left: 2rem;
		}

		.card {
			padding: 1.75rem;
		}
	}

	/* ---------- 1024px and up: pinned, the scroll walks the rail ---------- */
	@media (min-width: 64rem) {
		.pin {
			height: calc(100svh + (var(--count) - 1) * 50svh);
		}

		.stage {
			position: sticky;
			top: 0;
			height: 100svh;
			/* Top-aligned, not centred: cards differ in height, and the rail mustn't bob as you walk. */
			justify-content: flex-start;
			padding-block: max(5.5rem, calc(50svh - 20rem)) clamp(0.75rem, 2.5vh, 2rem);
		}

		/* Nothing in the stage gives way: it is sized to fit the screen instead. */
		.stage > * {
			flex: none;
		}

		.after {
			padding-block: clamp(1.5rem, 4vh, 2.5rem) clamp(3rem, 8vh, 5rem);
		}

		.along ul {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}

		/* The line under the headline moves beside it, as in the services header. */
		.intro {
			display: grid;
			grid-template-columns: auto minmax(15rem, 33rem);
			grid-template-areas:
				'kicker sub'
				'headline sub';
			justify-content: space-between;
			align-items: end;
			column-gap: clamp(2rem, 5vw, 5rem);
			row-gap: clamp(0.5rem, 1.2vh, 0.75rem);
		}

		.kicker {
			grid-area: kicker;
		}

		.headline {
			grid-area: headline;
			white-space: nowrap;
		}

		.sub {
			grid-area: sub;
			padding-bottom: 0.25rem;
		}

		.kicker {
			font-size: clamp(0.75rem, 1.45vh, 0.8125rem);
		}

		.headline {
			font-size: clamp(2.25rem, min(3.4vw, 5.4vh), 3rem);
		}

		.sub {
			font-size: clamp(0.9375rem, 1.9vh, 1.0625rem);
			line-height: 1.55;
		}

		/* The controls sit over the faded right end of the rail. */
		.rail-row {
			position: relative;
		}

		.controls {
			position: absolute;
			top: clamp(0.75rem, 2.6vh, 1.75rem);
			right: 0;
			z-index: 1;
			grid-template-columns: auto auto auto;
			grid-template-areas:
				'counter prev next'
				'hint hint hint';
			row-gap: 0.625rem;
			column-gap: 0.75rem;
			margin: 0;
			padding: 0.5rem max(clamp(2rem, 5.5vw, 5rem), calc((100vw - 1440px) / 2 + 5rem)) 0.5rem 5rem;
			background: linear-gradient(to right, transparent, var(--color-page) 4.5rem);
		}

		.hint {
			justify-self: end;
		}

		.step {
			width: 3rem;
			height: 3rem;
		}

		/* The rail can't be scrolled by hand here: the page scroll slides it. */
		.view {
			margin-top: clamp(0.25rem, 2vh, 1.5rem);
			padding-block: 0.625rem;
			overflow: hidden;
			/* Snapping still applies to a hidden-overflow box; here the transform does the sliding. */
			scroll-snap-type: none;
			mask-image: linear-gradient(to right, transparent 1.5rem, #000 var(--edge), #000 calc(100% - var(--edge)), transparent);
			--edge: clamp(2rem, 5.5vw, 5rem);
		}

		.rail {
			padding-inline: max(clamp(2rem, 5.5vw, 5rem), calc((100vw - 1440px) / 2 + 5rem)) 30rem;
			transform: translateX(calc(-1 * var(--offset)));
			transition: transform 0.7s var(--ease-out-expo);
		}

		.stop {
			width: clamp(16rem, 20.8vw, 19rem);
			gap: clamp(0.125rem, 0.6vh, 0.3125rem);
			padding-bottom: calc(0.375rem + 28px + clamp(0.375rem, 1.5vh, 1rem));
		}

		.date {
			font-size: 0.75rem;
		}

		.org {
			font-size: clamp(1.125rem, 2.3vh, 1.25rem);
		}

		.stop[data-state='active'] .org {
			font-size: clamp(1.25rem, 2.7vh, 1.5rem);
		}

		.role {
			font-size: 0.875rem;
		}

		.body {
			margin-top: clamp(0.25rem, 1.2vh, 0.75rem);
		}

		.card {
			padding: clamp(1.125rem, 3.2vh, 2.25rem) clamp(1.75rem, 3vw, 2.75rem);
			border-radius: 1.75rem;
		}

		.caret {
			position: absolute;
			top: -10px;
			left: calc(var(--caret) - 11px);
			display: block;
			width: 22px;
			height: 22px;
			border-radius: 3px;
			background: var(--color-amaranth-50);
			transform: rotate(45deg);
			transition: left 0.7s var(--ease-out-expo);
		}

		.swap > .left {
			display: flex;
		}

		.swap {
			display: grid;
			grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
			column-gap: clamp(2rem, 4vw, 3.5rem);
		}

		.left {
			gap: clamp(0.75rem, 2vh, 1.375rem);
		}

		.heading {
			gap: clamp(0.375rem, 1vh, 0.625rem);
		}

		.part {
			gap: clamp(0.5rem, 1.2vh, 0.625rem);
		}

		.summary {
			font-size: clamp(1.375rem, min(2vw, 3vh), 1.625rem);
		}

		.handled {
			gap: clamp(0.25rem, 0.9vh, 0.5rem);
		}

		.handled li {
			font-size: clamp(0.875rem, 1.75vh, 0.9375rem);
		}

		.tiles {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: clamp(0.625rem, 1.6vh, 0.875rem) 1.25rem;
		}

		.tile {
			min-height: clamp(5.25rem, 13.5vh, 9rem);
			padding: clamp(0.875rem, 2.2vh, 1.375rem);
			border-radius: 1.25rem;
		}

		.tiles[data-count='2'] .tile {
			min-height: clamp(6.5rem, 17vh, 10.5rem);
		}

		.tile .value {
			font-size: clamp(1.75rem, 3.8vh, 2.125rem);
		}

		.tile[data-long] .value {
			font-size: clamp(1.25rem, 2.9vh, 1.625rem);
		}

		.tile[data-kind='words'] .value {
			font-size: clamp(1.125rem, 2.3vh, 1.3125rem);
		}

		.tile .what {
			font-size: 0.875rem;
		}

		.skills {
			gap: 0.375rem;
		}

		.skills li {
			padding: 0.3125rem 0.625rem;
			font-size: 0.75rem;
		}
	}

	/* Wide screens give the card's two halves equal room. */
	@media (min-width: 80rem) {
		.swap {
			grid-template-columns: minmax(0, 1.08fr) minmax(0, 1fr);
		}
	}

	/* ---------- Entrance and the card swap ---------- */
	.experience[data-armed]:not([data-revealed]) .reveal {
		opacity: 0;
	}

	.experience[data-armed][data-revealed] .reveal {
		animation: experience-rise 0.8s var(--ease-out-expo) calc(var(--d) * 80ms) both;
	}

	@keyframes experience-rise {
		from {
			opacity: 0;
			transform: translateY(20px);
		}
	}

	.swap {
		animation: experience-swap 0.5s var(--ease-out-expo) both;
	}

	.swap[data-dir='prev'] {
		animation-name: experience-swap-back;
	}

	@keyframes experience-swap {
		from {
			opacity: 0;
			transform: translateX(18px);
		}
	}

	@keyframes experience-swap-back {
		from {
			opacity: 0;
			transform: translateX(-18px);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.reveal,
		.swap {
			animation: none !important;
		}

		.rail,
		.filled,
		.caret,
		.dot::before {
			transition: none !important;
		}
	}
</style>
