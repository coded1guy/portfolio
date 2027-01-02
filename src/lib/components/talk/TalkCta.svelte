<!--
	The booking aside, after the services section (Penpot: Pages › 05 · Talk CTA).
	A short band, not a full screen: one question, one line and one button. On
	amaranth 50, so it reads as its own block after the sky-blue services, with
	the gears mark turning slowly in the corner. Tells the nav to tint its glass to match.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import CtaLink from '#lib/components/cta/CtaLink.svelte';
	import { talk } from '#lib/content/talk.ts';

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
	id="talk"
	class="talk"
	data-surface="amaranth"
	data-armed={armed || undefined}
	data-revealed={revealed || undefined}
	aria-labelledby="talk-title"
>
	<div class="inner mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-[clamp(2rem,5.5vw,5rem)]">
		<div class="copy">
			<h2 id="talk-title" class="headline reveal" style:--d={0}>{talk.headline}</h2>
			<p class="sub reveal" style:--d={1}>{talk.sub}</p>
		</div>
		<div class="action reveal" style:--d={2}>
			<CtaLink href={talk.action.href} label={talk.action.label} />
		</div>
	</div>
</aside>

<style>
	.talk {
		position: relative;
		overflow: clip;
		background: var(--color-amaranth-50);
	}

	/* A large, faint ring in the corner that drifts round: a quiet nod to the gears in the logo. */
	.talk::before {
		content: '';
		position: absolute;
		right: -6rem;
		bottom: -9rem;
		width: 22rem;
		aspect-ratio: 1;
		border-radius: 50%;
		border: 2.5rem dashed color-mix(in srgb, var(--color-brand) 9%, transparent);
		animation: talk-turn 60s linear infinite;
		pointer-events: none;
	}

	@keyframes talk-turn {
		to {
			transform: rotate(1turn);
		}
	}

	.inner {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: 1.75rem;
		padding-block: 4rem;
	}

	.copy {
		display: flex;
		flex-direction: column;
		gap: 0.625rem;
	}

	.headline {
		max-width: 16em;
		font: 700 clamp(1.875rem, 1.1rem + 3.4vw, 3.25rem) / 1.08 var(--font-heading);
		letter-spacing: -0.03em;
		text-wrap: balance;
		color: var(--color-ink);
	}

	.sub {
		font: 700 clamp(1.0625rem, 0.9rem + 0.7vw, 1.375rem) / 1.4 var(--font-heading);
		color: var(--color-brand);
	}

	/* From 1024px: one row, words left and the button right. */
	@media (min-width: 64rem) {
		.inner {
			flex-direction: row;
			align-items: center;
			justify-content: space-between;
			gap: 3rem;
			padding-block: clamp(4.5rem, 11vh, 7rem);
		}

		.talk::before {
			right: 8%;
			bottom: -12rem;
			width: 28rem;
			border-width: 3rem;
		}
	}

	/* ---------- Entrance ---------- */
	.talk[data-armed]:not([data-revealed]) .reveal {
		opacity: 0;
	}

	.talk[data-armed][data-revealed] .reveal {
		animation: talk-rise 0.8s var(--ease-out-expo) calc(var(--d) * 90ms) both;
	}

	@keyframes talk-rise {
		from {
			opacity: 0;
			transform: translateY(20px);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.reveal {
			animation: none !important;
		}

		.talk::before {
			animation: none;
		}
	}
</style>
