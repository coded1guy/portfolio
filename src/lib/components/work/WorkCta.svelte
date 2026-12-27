<!--
	The closing call to action, after the skills section (Penpot: Pages › 11 · Work with me aside).
	A short band on light sky: a big two-part question, two lines and one button.
	From 1024px the second line starts on its own line ("Tell me…"), and the button
	sits to the right of the lines; below that the lines wrap freely and the button
	follows. Tells the nav to tint its glass to match.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import CtaLink from '#lib/components/cta/CtaLink.svelte';
	import { work } from '#lib/content/work.ts';

	let aside: HTMLElement;
	let armed = $state(false);
	let revealed = $state(false);

	onMount(() => {
		// Already on screen (a reload mid-page): show it as it is, no entrance.
		const rect = aside.getBoundingClientRect();
		if (rect.top < innerHeight * 0.85 && rect.bottom > 0) revealed = true;
		else armed = true;

		const seen = new IntersectionObserver(
			(entries) => {
				if (entries.some((entry) => entry.isIntersecting)) {
					revealed = true;
					seen.disconnect();
				}
			},
			{ threshold: 0.4 }
		);
		seen.observe(aside);
		return () => seen.disconnect();
	});
</script>

<aside
	bind:this={aside}
	id="work-with-me"
	class="work"
	data-surface="sky"
	data-armed={armed || undefined}
	data-revealed={revealed || undefined}
	aria-labelledby="work-title"
>
	<div class="inner mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-[clamp(2rem,5.5vw,5rem)]">
		<p class="kicker reveal" style:--d={0}>{work.kicker}</p>
		<h2 id="work-title" class="question reveal" style:--d={1}>
			<span class="ask">{work.question}</span>
			<span class="answer">{work.answer}</span>
		</h2>
		<div class="foot">
			<p class="lines reveal" style:--d={2}>
				{#each work.lines as line, i (line)}
					{#if i > 0}{' '}{/if}<span class="line">{line}</span>
				{/each}
			</p>
			<div class="action reveal" style:--d={3}>
				<CtaLink href={work.action.href} label={work.action.label} />
			</div>
		</div>
	</div>
</aside>

<style>
	.work {
		position: relative;
		overflow: clip;
		background: var(--color-sky-100);
	}

	.inner {
		display: flex;
		flex-direction: column;
		padding-block: 4rem;
	}

	.kicker {
		font: 700 0.75rem / 1.2 var(--font-heading);
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--color-sky-700);
	}

	.question {
		margin-top: 1rem;
		font: 800 clamp(2.75rem, 1rem + 6.6vw, 7rem) / 0.98 var(--font-heading);
		letter-spacing: -0.04em;
		color: var(--color-ink);
	}

	.ask,
	.answer {
		display: block;
		text-wrap: balance;
	}

	.answer {
		color: var(--color-brand);
	}

	.foot {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 1.75rem;
		margin-top: 1.75rem;
	}

	.lines {
		max-width: 40em;
		font: 400 clamp(1rem, 0.95rem + 0.2vw, 1.0625rem) / 1.6 var(--font-body);
		color: var(--color-taupe-700);
	}

	/* From 1024px: the lines on the left, "Tell me…" starting its own line, and the button on the right. */
	@media (min-width: 64rem) {
		.inner {
			padding-block: clamp(4.5rem, 10vh, 6rem);
		}

		.foot {
			flex-direction: row;
			align-items: center;
			justify-content: space-between;
			gap: 3rem;
			margin-top: 2.25rem;
		}

		/* A touch smaller on narrow desktops, so each line stays on one line beside the button. */
		.lines {
			max-width: none;
			font-size: clamp(1rem, 0.1rem + 1.4vw, 1.0625rem);
		}

		.line {
			display: block;
		}

		.action {
			flex: none;
		}
	}

	/* ---------- Entrance ---------- */
	.work[data-armed]:not([data-revealed]) .reveal {
		opacity: 0;
	}

	.work[data-armed][data-revealed] .reveal {
		animation: work-rise 0.8s var(--ease-out-expo) calc(var(--d) * 90ms) both;
	}

	@keyframes work-rise {
		from {
			opacity: 0;
			transform: translateY(20px);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.reveal {
			animation: none !important;
		}
	}
</style>
