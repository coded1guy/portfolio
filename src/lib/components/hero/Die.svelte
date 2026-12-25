<!--
	One word of the rolling title (storyboard F3–F4). During the intro it is a
	3D cube with four faces that turns a quarter at each roll step; afterwards
	it is plain text showing the final face. All motion is CSS transforms.
-->
<script lang="ts">
	import type { DieSpec } from '#lib/intro/roles.ts';
	import { rollEnd, rolls } from '#lib/intro/timeline.ts';

	let { faces, finalSlot, lag = 0 }: DieSpec & { lag?: number } = $props();

	// One animation per roll; `animation-composition: add` stacks the quarter turns.
	const animations = $derived(
		rolls()
			.map(({ start, duration }) => `die-roll ${duration}ms var(--ease-roll) ${start + lag}ms both`)
			.join(', ')
	);
</script>

<span class="die" data-die>
	<span class="cube" style:--rolls={animations}>
		{#each faces as face, slot (slot)}
			<span class={['face', { final: slot === finalSlot }]} style:--slot={slot}>
				{#if face.swap}
					{const swapAt = $derived(`${rollEnd(face.swap.afterRoll) + lag}ms`)}
					<span class="text out" data-measure={slot === 0 ? '' : undefined} style:--swap-at={swapAt}>{face.text}</span>
					<span class="text in" style:--swap-at={swapAt}>{face.swap.text}</span>
				{:else}
					<span class="text" data-measure={slot === 0 ? '' : undefined}>{face.text}</span>
				{/if}
			</span>
		{/each}
	</span>
</span>

<style>
	/* Final state (and reduced motion): plain text, only the final face. */
	.die {
		position: relative;
		display: block;
		width: 3.75em; /* fits the longest word, "Software" (3.61em), so nothing jumps */
		height: 1.05em;
		perspective: 7em;
	}

	.cube {
		display: block;
		height: 100%;
	}

	.face {
		display: none;
	}

	.face.final {
		display: grid;
	}

	.text {
		grid-area: 1 / 1;
		justify-self: start; /* shrink to the word, so it can be measured */
		white-space: nowrap;
	}

	/* After the intro a swapping face shows its second word. */
	.text.out {
		visibility: hidden;
	}

	/* Intro: a cube. Face n sits n quarter turns round; each roll turns the cube +90°. */
	@media (prefers-reduced-motion: no-preference) {
		:global(html:not([data-intro='seen'])) .cube {
			transform-style: preserve-3d;
			transform: translateZ(-0.525em);
			animation: var(--rolls);
			animation-composition: add;
		}

		:global(html:not([data-intro='seen'])) .face {
			position: absolute;
			inset: 0;
			display: grid;
			backface-visibility: hidden;
			transform: rotateX(calc(var(--slot) * -90deg)) translateZ(0.525em);
		}

		/* A face that comes round again swaps its word while it faces away. */
		:global(html:not([data-intro='seen'])) .text.out {
			animation: hold-visible var(--swap-at) linear;
		}

		:global(html:not([data-intro='seen'])) .text.in {
			animation: hold-hidden var(--swap-at) linear;
		}

		/* Faces fade as they turn away, like the ghosted words in the storyboard. */
		:global(html:not([data-intro='seen'])) .die {
			padding-block: 0.4em;
			margin-block: -0.4em;
			box-sizing: content-box;
			mask-image: linear-gradient(transparent, #000 0.38em, #000 calc(100% - 0.38em), transparent);
		}
	}

	@keyframes -global-die-roll {
		from {
			transform: rotateX(0deg);
		}
		to {
			transform: rotateX(90deg);
		}
	}

	/* Equal keyframes: the value holds for the whole duration, then the base style returns. */
	@keyframes hold-visible {
		from,
		to {
			visibility: visible;
		}
	}

	@keyframes hold-hidden {
		from,
		to {
			visibility: hidden;
		}
	}
</style>
