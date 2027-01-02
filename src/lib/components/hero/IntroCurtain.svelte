<!--
	Storyboard F1–F2: a full-screen curtain where "Hi, I am Emmanuel Olubiyi"
	reveals word by word, holds, fades away, and then the curtain lifts.
	The hero is already rendered underneath, so nothing re-lays out.
	It is decorative (the <h1> reads the greeting out), so it is inert: hidden
	from assistive tech, and clicks fall through to the page.
-->
<script lang="ts">
	let { words }: { words: readonly string[] } = $props();
</script>

<div class="curtain" inert aria-hidden="true" data-testid="intro-curtain">
	<p class="greeting">
		{#each words as word, i (i)}<span class="word" style:--i={i}>{word}</span>{#if i < words.length - 1}{' '}{/if}{/each}
	</p>
</div>

<style>
	.curtain {
		display: none;
	}

	.greeting {
		max-width: 18ch;
		font-family: var(--font-heading);
		font-weight: 200;
		font-size: clamp(2.5rem, 6vw, 5.25rem);
		line-height: 1.06;
		letter-spacing: -0.035em;
		text-align: center;
		text-wrap: balance;
		color: var(--color-ink);
	}

	@media (prefers-reduced-motion: no-preference) {
		:global(html:not([data-intro='seen'])) .curtain {
			position: fixed;
			inset: 0;
			z-index: 40;
			display: grid;
			place-items: center;
			padding: 1.5rem;
			background: var(--color-page);
			animation: curtain-out var(--d-curtain-out) var(--ease-out-quint) var(--t-curtain-out) both;
		}

		.greeting {
			animation: greeting-out var(--d-greeting-out) var(--ease-in-out-quart) var(--t-greeting-out) both;
		}

		.word {
			display: inline-block;
			animation: word-in var(--d-greeting) var(--ease-out-expo)
				calc(var(--t-greeting) + var(--i) * var(--t-greeting-stagger)) both;
		}
	}

	@keyframes word-in {
		from {
			opacity: 0;
			filter: blur(14px);
			transform: translateY(0.35em);
		}
	}

	@keyframes greeting-out {
		to {
			opacity: 0;
			filter: blur(10px);
			transform: translateY(-0.15em) scale(0.98);
		}
	}

	@keyframes curtain-out {
		to {
			opacity: 0;
			visibility: hidden;
		}
	}
</style>
