<!--
	One problem: its row in the list and its case.
	From 1024px the item dissolves (display: contents) so the row joins the list
	column and the case stacks with the others in the panel column; below that
	it is an accordion item whose case opens under its row.
-->
<script lang="ts">
	import ArrowIcon from '#lib/components/icons/ArrowIcon.svelte';
	import ChevronIcon from '#lib/components/icons/ChevronIcon.svelte';
	import type { Problem } from '#lib/content/problems.ts';

	let {
		problem,
		index,
		total,
		open,
		next,
		autoplay,
		onselect,
		onstep,
		onkey
	}: {
		problem: Problem;
		index: number;
		total: number;
		open: boolean;
		/** Title of the problem after this one, for the "Next" link. */
		next: string;
		/** Whether the panel shows the auto-advance progress bar. */
		autoplay: boolean;
		onselect: (index: number) => void;
		onstep: (delta: number) => void;
		onkey: (event: KeyboardEvent, index: number) => void;
	} = $props();

	const pad = (n: number) => String(n).padStart(2, '0');
	const n = $derived(index + 1);
</script>

<div class="item" data-open={open || undefined} style:--i={index}>
	<h4 class="row-heading">
		<button
			type="button"
			class="row"
			id="problem-{n}"
			aria-expanded={open}
			aria-controls="case-{n}"
			onclick={() => onselect(index)}
			onkeydown={(event) => onkey(event, index)}
		>
			<span class="num">{pad(n)}</span>
			<span class="title">{problem.title}</span>
			<ChevronIcon class="chevron" />
		</button>
	</h4>

	<div class="case" id="case-{n}" role="region" aria-labelledby="problem-{n}" inert={!open}>
		<div class="clip">
			<div class="card">
				<div class="top">
					<span class="chip">{problem.group}</span>
					<span class="count">{pad(n)} / {pad(total)}</span>
				</div>
				<!-- The row already names the case for assistive tech. -->
				<p class="case-title" aria-hidden="true">{problem.title}</p>
				<p class="line">{problem.line}</p>
				<div class="story">
					<p class="label">A typical case</p>
					<p>{problem.story}</p>
				</div>
				<div class="boxes">
					<div class="box cost">
						<p class="label">What it costs</p>
						<p>{problem.cost}</p>
					</div>
					<div class="box takes">
						<p class="label">What it takes</p>
						<p>{problem.takes}</p>
					</div>
				</div>
				<div class="foot">
					<button type="button" class="step" aria-label="Previous problem" onclick={() => onstep(-1)}>
						<ArrowIcon back class="size-4" />
					</button>
					<button type="button" class="step step-next" aria-label="Next problem" onclick={() => onstep(1)}>
						<ArrowIcon class="size-4" />
					</button>
					<button type="button" class="next-link" onclick={() => onstep(1)}>
						<span>Next: {next}</span>
						<ArrowIcon class="size-4 shrink-0" />
					</button>
					{#if autoplay}
						<span class="progress" aria-hidden="true"><span class="fill"></span></span>
					{/if}
				</div>
			</div>
		</div>
	</div>
</div>

<style>
	/* ---------- Phones and tablets: an accordion ---------- */
	.item {
		/* Text stays put when the card fills in behind it. */
		margin-inline: -0.75rem;
		padding-inline: 0.75rem;
		border-bottom: 1px solid var(--color-line);
		border-radius: 0;
		transition:
			background-color 0.45s var(--ease-out-quint),
			border-radius 0.45s var(--ease-out-quint),
			border-color 0.3s;
	}

	.item[data-open] {
		border-color: transparent;
		border-radius: 1rem;
		background: var(--color-page);
		box-shadow: 0 16px 40px -28px color-mix(in srgb, var(--color-scrim) 30%, transparent);
	}

	.row {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		width: 100%;
		min-height: 3.5rem;
		padding-block: 0.625rem;
		text-align: left;
		font: 600 1rem / 1.3 var(--font-heading);
		color: var(--color-ink);
		border-radius: 0.5rem;
	}

	.num {
		flex: 0 0 1.5rem;
		font: 700 0.75rem / 1 var(--font-heading);
		letter-spacing: 0.05em;
		color: var(--color-ink-soft);
		transition: color 0.3s;
	}

	.title {
		flex: 1;
		transition: font-weight 0.35s var(--ease-out-quint);
	}

	.item[data-open] .num {
		color: var(--color-brand);
	}

	.item[data-open] .title {
		font-weight: 700;
	}

	.row :global(.chevron) {
		flex: 0 0 1.25rem;
		height: 1.25rem;
		color: var(--color-ink-soft);
		transition:
			transform 0.5s var(--ease-out-expo),
			color 0.3s;
	}

	.item[data-open] .row :global(.chevron) {
		transform: rotate(180deg);
		color: var(--color-brand);
	}

	/* Height animates through a 0fr → 1fr grid row; hidden once closed so it leaves the tab order and the a11y tree. */
	.case {
		display: grid;
		grid-template-rows: 0fr;
		visibility: hidden;
		transition:
			grid-template-rows 0.55s var(--ease-out-expo),
			visibility 0s linear 0.55s;
	}

	.item[data-open] .case {
		grid-template-rows: 1fr;
		visibility: visible;
		transition-delay: 0s;
	}

	.clip {
		min-height: 0;
		overflow: hidden;
	}

	.card {
		display: flex;
		flex-direction: column;
		gap: 0.875rem;
		padding-bottom: 1.25rem;
	}

	/* The parts of the case rise in one after another. */
	.card > * {
		opacity: 0;
		transform: translateY(8px);
		transition:
			opacity 0.25s ease-out,
			transform 0.5s var(--ease-out-expo);
	}

	.item[data-open] .card > * {
		opacity: 1;
		transform: none;
		transition-delay: calc(100ms + var(--k, 0) * 45ms);
	}

	.card > :nth-child(2) {
		--k: 1;
	}
	.card > :nth-child(3) {
		--k: 1;
	}
	.card > :nth-child(4) {
		--k: 2;
	}
	.card > :nth-child(5) {
		--k: 3;
	}
	.card > :nth-child(6) {
		--k: 4;
	}

	/* Desktop-only parts of the panel. */
	.top,
	.case-title,
	.step,
	.progress {
		display: none;
	}

	.line {
		font: 700 0.875rem / 1.4 var(--font-heading);
		color: var(--color-ink-soft);
	}

	.label {
		margin-bottom: 0.375rem;
		font: 700 0.6875rem / 1.2 var(--font-heading);
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--color-brand);
	}

	.story p:last-child {
		font-size: 0.9375rem;
		line-height: 1.6;
	}

	.boxes {
		display: grid;
		gap: 0.625rem;
	}

	.box {
		padding: 0.75rem 0.875rem;
		border-radius: 0.75rem;
		font-size: 0.875rem;
		line-height: 1.5;
	}

	.cost {
		background: var(--color-taupe-100);
	}

	.cost .label {
		color: var(--color-ink-soft);
	}

	.takes {
		background: var(--color-mint-100);
	}

	.takes .label {
		color: var(--color-green-700);
	}

	.foot {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}

	.next-link {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		min-width: 0;
		text-align: left;
		font: 700 0.8125rem / 1.4 var(--font-heading);
		color: var(--color-ink);
		border-radius: 0.375rem;
	}

	.next-link span {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.next-link :global(svg) {
		transition: transform 0.4s var(--ease-out-expo);
	}

	.next-link:hover :global(svg) {
		transform: translateX(3px);
	}

	@media (min-width: 40rem) {
		.row {
			font-size: 1.0625rem;
		}

		.item {
			margin-inline: -1rem;
			padding-inline: 1rem;
		}

		.boxes {
			grid-template-columns: 1fr 1fr;
			gap: 0.875rem;
		}

		.story p:last-child {
			font-size: 1rem;
		}
	}

	/* ---------- 1024px and up: list on the left, the open case on the right ---------- */
	@media (min-width: 64rem) {
		.item {
			display: contents;
		}

		.row-heading {
			grid-column: 1;
			position: relative;
			z-index: 1;
		}

		.row {
			min-height: clamp(1.6875rem, 3.65vh, 2.0625rem);
			width: calc(100% + 0.75rem);
			margin-inline-start: -0.75rem;
			padding: 0 0.75rem;
			font-size: clamp(0.875rem, 1.78vh, 1rem);
		}

		.row:hover .title {
			font-weight: 700;
		}

		.row :global(.chevron) {
			display: none;
		}

		.num {
			font-size: clamp(0.6875rem, 1.33vh, 0.75rem);
		}

		/* Every case shares the panel cell; the open one fades and rises in while the last one fades out. */
		.case {
			grid-column: 2;
			grid-row: 1 / -1;
			display: block;
			opacity: 0;
			transform: translateY(14px) scale(0.985);
			transform-origin: 50% 0;
			transition:
				opacity 0.2s ease-out,
				transform 0.5s var(--ease-out-expo),
				visibility 0s linear 0.2s;
		}

		.item[data-open] .case {
			opacity: 1;
			transform: none;
			transition:
				opacity 0.4s ease-out 0.12s,
				transform 0.6s var(--ease-out-expo) 0.12s,
				visibility 0s;
		}

		.clip {
			height: 100%;
			overflow: visible;
		}

		.card {
			height: 100%;
			gap: clamp(0.75rem, 2vh, 1.125rem);
			padding: clamp(1.5rem, 4vh, 2.5rem);
			border-radius: 1.5rem;
			background: var(--color-page);
			box-shadow: 0 20px 48px -20px color-mix(in srgb, var(--color-scrim) 14%, transparent);
		}

		.item[data-open] .card > * {
			transition-delay: calc(160ms + var(--k, 0) * 50ms);
		}

		.top {
			display: flex;
			align-items: center;
			justify-content: space-between;
		}

		.chip {
			padding: 0.25rem 0.625rem;
			border-radius: 999px;
			background: var(--color-amaranth-50);
			font: 700 0.6875rem / 1.3 var(--font-heading);
			letter-spacing: 0.04em;
			text-transform: uppercase;
			color: var(--color-brand);
		}

		.count {
			font: 700 0.8125rem / 1 var(--font-heading);
			color: var(--color-ink-soft);
		}

		.case-title {
			display: block;
			font: 700 clamp(1.625rem, 3.8vh, 2.125rem) / 1.1 var(--font-heading);
			letter-spacing: -0.03em;
			color: var(--color-ink);
		}

		.line {
			margin-top: -0.5rem;
			font-size: clamp(0.875rem, 1.78vh, 1rem);
		}

		.story p:last-child {
			font-size: clamp(0.9375rem, 1.9vh, 1.0625rem);
		}

		.box {
			font-size: clamp(0.8125rem, 1.56vh, 0.875rem);
			padding: clamp(0.625rem, 1.56vh, 0.875rem) 1rem;
		}

		.foot {
			margin-top: auto;
		}

		.step {
			display: grid;
			place-items: center;
			flex: 0 0 2.5rem;
			height: 2.5rem;
			border-radius: 999px;
			border: 1px solid var(--color-line);
			color: var(--color-ink);
			transition:
				background-color 0.2s,
				color 0.2s,
				border-color 0.2s,
				transform 0.3s var(--ease-out-expo);
		}

		.step-next {
			border-color: var(--color-ink);
			background: var(--color-ink);
			color: var(--color-page);
		}

		.step:hover {
			transform: translateY(-1px);
			border-color: var(--color-ink);
		}

		.next-link {
			font-size: 0.875rem;
		}

		/* Auto-advance: when the bar fills, the board moves on. Hover, focus or scrolling away pauses it. */
		.progress {
			display: block;
			position: relative;
			flex: 0 0 7.5rem;
			height: 3px;
			margin-inline-start: auto;
			overflow: hidden;
			border-radius: 2px;
			background: var(--color-line);
		}

		.fill {
			position: absolute;
			inset: 0;
			background: var(--color-brand);
			transform: scaleX(0);
			transform-origin: left;
		}

		.item[data-open] .fill {
			animation: problem-progress var(--autoplay-ms, 9000ms) linear forwards;
		}

		:global(.board:not([data-inview])) .fill,
		:global(.board:hover) .fill,
		:global(.board:focus-within) .fill {
			animation-play-state: paused;
		}
	}

	/* Wide screens: one Next control, the dark pill that names what comes next. */
	@media (min-width: 80rem) {
		.step-next {
			display: none;
		}

		.next-link {
			height: 2.5rem;
			padding-inline: 1.125rem 1rem;
			border-radius: 999px;
			background: var(--color-ink);
			color: var(--color-page);
			transition: transform 0.3s var(--ease-out-expo);
		}

		.next-link:hover {
			transform: translateY(-1px);
		}
	}

	/* Small laptops: the arrows are enough, the "Next" line would wrap. */
	@media (min-width: 64rem) and (max-width: 79.99rem) {
		.next-link {
			display: none;
		}

		.card {
			gap: clamp(0.625rem, 1.7vh, 1rem);
			padding: clamp(1.25rem, 3.2vh, 2rem);
		}
	}

	/* ---------- Entrance, once the section scrolls into view ---------- */
	:global(.problems[data-armed]:not([data-revealed])) .row-heading,
	:global(.problems[data-armed]:not([data-revealed])) .case {
		opacity: 0;
	}

	:global(.problems[data-armed][data-revealed]) .row-heading {
		animation: problem-rise 0.7s var(--ease-out-expo) calc(280ms + var(--i) * 45ms) both;
	}

	@media (min-width: 64rem) {
		:global(.problems[data-armed][data-revealed]) .row-heading {
			animation-name: problem-slide;
		}

	}

	:global(.problems[data-armed][data-revealed]) .item[data-open] .case {
		animation: problem-rise 0.9s var(--ease-out-expo) 360ms both;
	}

	@keyframes problem-progress {
		to {
			transform: scaleX(1);
		}
	}

	@keyframes problem-rise {
		from {
			opacity: 0;
			transform: translateY(18px);
		}
	}

	@keyframes problem-slide {
		from {
			opacity: 0;
			transform: translateX(-16px);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.item,
		.case,
		.card > *,
		.title,
		.row :global(.chevron) {
			transition: none !important;
		}

		.row-heading,
		.case {
			animation: none !important;
		}

		.progress {
			display: none !important;
		}
	}
</style>
