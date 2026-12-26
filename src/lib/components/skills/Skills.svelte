<!--
	The skills section, after experience (Penpot: Pages › 07 · Skills). Three
	rows of very large names, one per depth: solid ink for what I build with
	every day, brand pink for what I plan and lead with my team, outlined for
	what I've explored and can lead. Each row drifts sideways, alternating
	direction. The drift stops while the pointer is on the names, off screen, with the pause button
	(WCAG 2.2.2) and with reduced motion, where the names wrap instead. Each row
	is a real list; its moving copy is hidden from assistive tech. Fitted to
	the screen from 1024px. Cornsilk, so it reads as its own section after the
	white experience section, and tells the nav to tint its glass to match.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import PlayIcon from '#lib/components/icons/PlayIcon.svelte';
	import { skillRows, skillsIntro, skillsMotion } from '#lib/content/skills.ts';

	let section: HTMLElement;
	let armed = $state(false);
	let revealed = $state(false);
	let onScreen = $state(false);
	let paused = $state(false);

	/** Seconds per loop: longer rows take longer, so every row drifts at about the same speed. */
	const loop = (words: readonly string[]) => Math.round(words.join('').length * 0.8);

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

		// Off screen, the names stand still: no work for frames nobody sees.
		const visible = new IntersectionObserver((entries) => {
			for (const entry of entries) onScreen = entry.isIntersecting;
		});
		visible.observe(section);

		return () => {
			seen.disconnect();
			visible.disconnect();
		};
	});
</script>

<section
	bind:this={section}
	id="skills"
	class="skills"
	data-surface="cornsilk"
	data-armed={armed || undefined}
	data-revealed={revealed || undefined}
	data-moving={(onScreen && !paused) || undefined}
	aria-labelledby="skills-title"
>
	<div class="frame mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-[clamp(2rem,5.5vw,5rem)]">
		<div class="intro">
			<p class="kicker reveal" style:--d={0}>{skillsIntro.overline}</p>
			<h2 id="skills-title" class="headline reveal" style:--d={1}>{skillsIntro.headline}</h2>
			<p class="sub reveal" style:--d={2}>{skillsIntro.sub}</p>
		</div>
	</div>

	<div class="rows">
		{#each skillRows as row, i (row.depth)}
			<div class="row" data-depth={row.depth} style:--d={3 + i}>
				<div class="frame mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-[clamp(2rem,5.5vw,5rem)]">
					<div class="meta reveal" style:--d={3 + i}>
						<h3 class="tag" id="skills-{row.depth}">{row.tag}</h3>
						<p class="line">{row.line}</p>
						{#if i === 0}
							<button
								type="button"
								class="pause"
								aria-pressed={paused}
								aria-label={paused ? skillsMotion.play : skillsMotion.pause}
								onclick={() => (paused = !paused)}
							>
								{#if paused}
									<PlayIcon class="icon play" />
									<span aria-hidden="true">Play</span>
								{:else}
									<svg class="icon" viewBox="0 0 12 14" fill="currentColor" aria-hidden="true"><rect x="1" y="1" width="3.5" height="12" rx="1" /><rect x="7.5" y="1" width="3.5" height="12" rx="1" /></svg>
									<span aria-hidden="true">Pause</span>
								{/if}
							</button>
						{/if}
					</div>
				</div>
				<div class="lane reveal" style:--d={3.5 + i}>
					<div class="track" style:--loop="{loop(row.words)}s">
						<ul class="words" aria-labelledby="skills-{row.depth}">
							{#each row.words as word (word)}
								<li>{word}</li>
							{/each}
						</ul>
						<ul class="words copy" aria-hidden="true">
							{#each row.words as word (word)}
								<li>{word}</li>
							{/each}
						</ul>
					</div>
				</div>
			</div>
		{/each}
	</div>
</section>

<style>
	/* Cornsilk: its own colour after the white experience section. */
	.skills {
		position: relative;
		overflow-x: clip;
		padding-block: 5rem 4rem;
		background: var(--color-cornsilk-100);
	}

	/* ---------- Head ---------- */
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
		max-width: 14em;
		font: 700 clamp(2rem, 1.2rem + 3.6vw, 3rem) / 1.08 var(--font-heading);
		letter-spacing: -0.03em;
		text-wrap: balance;
		color: var(--color-ink);
	}

	.sub {
		max-width: 36em;
		font-size: 1rem;
		line-height: 1.6;
		color: var(--color-ink-soft);
	}

	/* ---------- Rows ---------- */
	.rows {
		display: flex;
		flex-direction: column;
		gap: 2rem;
		margin-top: 2.5rem;
	}

	.meta {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 0.875rem;
	}

	.tag {
		padding: 0.25rem 0.625rem;
		border-radius: 999px;
		font: 700 0.6875rem / 1.2 var(--font-heading);
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	.row[data-depth='hands'] .tag {
		background: var(--color-ink);
		color: var(--color-page);
	}

	.row[data-depth='team'] .tag {
		background: var(--color-brand);
		color: #fff;
	}

	.row[data-depth='explored'] .tag {
		border: 1.5px dashed var(--color-ink);
		padding: calc(0.25rem - 1.5px) calc(0.625rem - 1.5px);
		color: var(--color-ink);
	}

	.line {
		font-size: 0.9375rem;
		line-height: 1.4;
		color: var(--color-ink-soft);
	}

	.pause {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		min-height: 2.25rem;
		margin-left: auto;
		padding: 0.375rem 0.875rem;
		border: 1px solid color-mix(in srgb, var(--color-ink) 25%, transparent);
		border-radius: 999px;
		background: color-mix(in srgb, #fff 70%, transparent);
		font: 700 0.75rem / 1 var(--font-heading);
		color: var(--color-ink);
		cursor: pointer;
		transition:
			background-color 0.2s,
			border-color 0.2s;
	}

	.pause:hover {
		border-color: var(--color-ink);
		background: #fff;
	}

	.pause:focus-visible {
		outline: 2px solid var(--color-focus);
		outline-offset: 2px;
	}

	.pause :global(.icon) {
		width: 0.625rem;
		height: 0.75rem;
	}

	/* ---------- The moving names ---------- */
	.lane {
		margin-top: 0.75rem;
		overflow: hidden;
	}

	.track {
		display: flex;
		width: max-content;
		animation: skills-drift var(--loop) linear infinite;
		animation-play-state: paused;
	}

	.row[data-depth='team'] .track {
		animation-direction: reverse;
	}

	.skills[data-moving] .track {
		animation-play-state: running;
	}

	.skills[data-moving] .lane:hover .track {
		animation-play-state: paused;
	}

	.words {
		display: flex;
		flex: none;
		gap: var(--gap);
		padding-right: var(--gap);
		--gap: clamp(1.75rem, 4vw, 3.5rem);
	}

	.words li {
		font: 700 clamp(2.75rem, 1.6rem + 5vw, 5.5rem) / 1.05 var(--font-heading);
		letter-spacing: -0.035em;
		white-space: nowrap;
	}

	.row[data-depth='hands'] li {
		color: var(--color-ink);
	}

	.row[data-depth='team'] li {
		color: var(--color-brand);
	}

	/*
	 * Outlined: a double-width stroke painted under a cornsilk fill, so 1.5px
	 * shows outside each letter and the font's inner overlaps stay hidden.
	 */
	.row[data-depth='explored'] li {
		color: var(--color-cornsilk-100);
		-webkit-text-stroke: 3px var(--color-ink);
		paint-order: stroke fill;
	}

	@keyframes skills-drift {
		to {
			transform: translateX(-50%);
		}
	}

	/* ---------- Desktop: fitted to the screen ---------- */
	@media (min-width: 64rem) {
		.skills {
			display: flex;
			flex-direction: column;
			justify-content: center;
			min-height: 100svh;
			padding-block: max(5.5rem, calc(50svh - 20rem)) 2rem;
		}

		/* The line under the headline moves beside it, as in the experience header. */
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
			font-size: clamp(0.75rem, 1.45vh, 0.8125rem);
		}

		.headline {
			grid-area: headline;
			max-width: 13em;
			font-size: clamp(2.25rem, min(3.4vw, 5.4vh), 3rem);
		}

		.sub {
			grid-area: sub;
			padding-bottom: 0.25rem;
			font-size: clamp(0.9375rem, 1.9vh, 1.0625rem);
		}

		.rows {
			gap: clamp(1rem, 3.6vh, 2.75rem);
			margin-top: clamp(1.75rem, 5vh, 3.5rem);
		}

		.lane {
			margin-top: clamp(0.25rem, 1vh, 0.75rem);
		}

		.words li {
			font-size: clamp(3rem, min(6.2vw, 9.4vh), 5.5rem);
		}
	}

	/* ---------- Entrance ---------- */
	.skills[data-armed]:not([data-revealed]) .reveal {
		opacity: 0;
	}

	.skills[data-armed][data-revealed] .reveal {
		animation: skills-rise 0.8s var(--ease-out-expo) calc(var(--d) * 80ms) both;
	}

	@keyframes skills-rise {
		from {
			opacity: 0;
			transform: translateY(20px);
		}
	}

	/* Reduced motion: no drift, no entrance. The names wrap so every one shows. */
	@media (prefers-reduced-motion: reduce) {
		.reveal {
			animation: none !important;
		}

		.track {
			width: auto;
			animation: none;
		}

		.words {
			flex: 1 1 auto;
			flex-wrap: wrap;
			min-width: 0;
			row-gap: 0.25rem;
			padding-right: 0;
		}

		/* A long name ("+ what your problem needs") may break onto a second line on phones. */
		.words li {
			font-size: clamp(2rem, 1.2rem + 3vw, 3.75rem);
			white-space: normal;
		}

		.words.copy,
		.pause {
			display: none;
		}

		/* Wrapped, the names keep to the page margins like the rest of the section. */
		.lane {
			max-width: 1440px;
			margin-inline: auto;
			padding-inline: 1.25rem;
		}
	}

	@media (prefers-reduced-motion: reduce) and (min-width: 40rem) {
		.lane {
			padding-inline: 2rem;
		}
	}

	@media (prefers-reduced-motion: reduce) and (min-width: 64rem) {
		.lane {
			padding-inline: clamp(2rem, 5.5vw, 5rem);
		}
	}
</style>
