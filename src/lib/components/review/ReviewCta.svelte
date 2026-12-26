<!--
	The technical review call to action, between the problem section and services
	(Penpot: Pages › 03 · Review CTA). Three questions a review answers and one
	button. Copy on the left and the questions on the right from 1024px (fitted
	to the screen), stacked below that. Sits on cornsilk, a clear change from the
	taupe above and the sky blue below, and tells the nav to tint its glass to match.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import ArrowIcon from '#lib/components/icons/ArrowIcon.svelte';
	import { review } from '#lib/content/review.ts';

	let section: HTMLElement;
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
			{ threshold: 0.25 }
		);
		seen.observe(section);
		return () => seen.disconnect();
	});
</script>

<section
	bind:this={section}
	id="review"
	class="review"
	data-surface="cornsilk"
	data-armed={armed || undefined}
	data-revealed={revealed || undefined}
	aria-labelledby="review-title"
>
	<div class="inner mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-[clamp(2rem,5.5vw,5rem)]">
		<div class="copy">
			<p class="kicker reveal" style:--d={0}>{review.overline}</p>
			<h2 id="review-title" class="headline reveal" style:--d={1}>{review.headline}</h2>
			<p class="sub reveal" style:--d={2}>{review.sub}</p>
			<div class="action reveal" style:--d={3}>
				<p class="lead">{review.action.lead}</p>
				<a class="button" href={review.action.href}>
					{review.action.label}
					<ArrowIcon class="size-[1.125rem]" />
				</a>
			</div>
		</div>

		<ol class="questions">
			{#each review.questions as question, i (question.title)}
				<li class="question" style:--d={2 + i}>
					<span class="num" aria-hidden="true">{pad(i)}</span>
					<div class="text">
						<h3 class="title">{question.title}</h3>
						<p class="line">{question.line}</p>
					</div>
				</li>
			{/each}
		</ol>
	</div>
</section>

<style>
	/* Cornsilk: its own colour between the taupe problem section and the sky-blue services. */
	.review {
		position: relative;
		/* The questions slide in from the right: never let that widen the page. */
		overflow-x: clip;
		background: var(--color-cornsilk-100);
	}

	.inner {
		display: flex;
		flex-direction: column;
		gap: 2.25rem;
		padding-block: 5rem;
	}

	.copy {
		display: flex;
		flex-direction: column;
		gap: 0.875rem;
	}

	.kicker {
		font: 700 0.75rem / 1.2 var(--font-heading);
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--color-brand);
	}

	.headline {
		max-width: 12em;
		font: 700 clamp(2.25rem, 1.3rem + 4vw, 3.25rem) / 1.05 var(--font-heading);
		letter-spacing: -0.03em;
		text-wrap: pretty;
		color: var(--color-ink);
	}

	.sub {
		max-width: 34em;
		font-size: 1.0625rem;
		line-height: 1.6;
		color: var(--color-ink-soft);
	}

	.action {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.875rem;
		margin-top: 0.75rem;
	}

	.lead {
		font: 700 1rem / 1.4 var(--font-heading);
		color: var(--color-ink);
	}

	.button {
		display: inline-flex;
		align-items: center;
		gap: 0.75rem;
		padding: 1rem 1.625rem;
		border-radius: 999px;
		background: var(--color-brand);
		font: 700 1.0625rem / 1.2 var(--font-heading);
		color: var(--color-page);
		box-shadow: 0 14px 30px -18px rgb(153 0 51 / 0.7);
		transition:
			background-color 0.2s,
			transform 0.4s var(--ease-out-expo),
			box-shadow 0.4s var(--ease-out-expo);
	}

	.button:hover {
		background: var(--color-brand-hover);
		transform: translateY(-2px);
		box-shadow: 0 20px 36px -18px rgb(153 0 51 / 0.75);
	}

	.button:active {
		background: var(--color-brand-pressed);
		transform: translateY(0) scale(0.98);
		transition-duration: 0.15s;
	}

	.button :global(svg) {
		transition: transform 0.4s var(--ease-out-expo);
	}

	.button:hover :global(svg) {
		transform: translateX(4px);
	}

	.questions {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.question {
		display: flex;
		gap: 1rem;
		padding: 1.25rem;
		border-radius: 1.25rem;
		background: #fff;
	}

	.num {
		flex: 0 0 2.25rem;
		font: 700 1.5rem / 1.1 var(--font-heading);
		color: var(--color-brand);
	}

	.text {
		display: flex;
		flex-direction: column;
		gap: 0.375rem;
	}

	.title {
		font: 700 1.1875rem / 1.25 var(--font-heading);
		letter-spacing: -0.01em;
		color: var(--color-ink);
	}

	.line {
		font-size: 0.9375rem;
		line-height: 1.5;
		color: var(--color-ink-soft);
	}

	/* 1024px and up: fits the screen, copy left and questions right (620 : 600 in the design). */
	@media (min-width: 64rem) {
		.review {
			display: flex;
			min-height: 100svh;
		}

		.inner {
			display: grid;
			grid-template-columns: minmax(0, 620fr) minmax(0, 600fr);
			align-items: center;
			column-gap: clamp(3rem, 5.5vw, 5rem);
			padding-block: 5.5rem 2rem;
		}

		.copy {
			gap: clamp(0.75rem, 1.8vh, 1rem);
		}

		.kicker {
			font-size: clamp(0.75rem, 1.45vh, 0.8125rem);
		}

		.headline {
			max-width: none;
			font-size: clamp(2.75rem, min(4.4vw, 7.1vh), 4rem);
		}

		.sub {
			font-size: clamp(1rem, 2vh, 1.125rem);
		}

		.action {
			margin-top: clamp(0.75rem, 3vh, 1.75rem);
		}

		.questions {
			gap: clamp(0.75rem, 2.2vh, 1.25rem);
		}

		.question {
			gap: 1.375rem;
			padding: clamp(1.25rem, 3.3vh, 1.875rem);
			border-radius: 1.375rem;
		}

		.num {
			flex-basis: 2.5rem;
			font-size: clamp(1.5rem, 3.3vh, 1.875rem);
		}

		.title {
			font-size: clamp(1.125rem, 2.45vh, 1.375rem);
		}

		.line {
			font-size: clamp(0.9375rem, 1.8vh, 1rem);
		}
	}

	/* ---------- Entrance: the copy rises, the questions slide in from the right ---------- */
	.review[data-armed]:not([data-revealed]) .reveal,
	.review[data-armed]:not([data-revealed]) .question {
		opacity: 0;
	}

	.review[data-armed][data-revealed] .reveal {
		animation: review-rise 0.8s var(--ease-out-expo) calc(var(--d) * 80ms) both;
	}

	.review[data-armed][data-revealed] .question {
		animation: review-slide 0.9s var(--ease-out-expo) calc(var(--d) * 90ms) both;
	}

	@keyframes review-rise {
		from {
			opacity: 0;
			transform: translateY(20px);
		}
	}

	@keyframes review-slide {
		from {
			opacity: 0;
			transform: translateX(36px);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.reveal,
		.question {
			animation: none !important;
		}

		.button,
		.button :global(svg) {
			transition: none;
		}

		.button:hover,
		.button:hover :global(svg) {
			transform: none;
		}
	}
</style>
