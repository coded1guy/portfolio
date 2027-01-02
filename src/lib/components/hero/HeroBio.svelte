<!-- Storyboard F5: the bio drops in from above its own edge. -->
<script lang="ts">
	let { bio }: { bio: string } = $props();
</script>

<div class="bio-clip">
	<p class="bio max-w-[31em] text-[clamp(1.0625rem,0.95rem+0.35vw,1.25rem)] leading-[1.6] text-ink-soft">{bio}</p>
</div>

<style>
	/*
	 * The clip makes the drop a reveal; a little padding keeps descenders in,
	 * and the margin takes that padding back out of the layout. The gap below
	 * the title lives here too: a Tailwind margin class would lose to this rule.
	 */
	.bio-clip {
		--title-gap: clamp(1.75rem, 1rem + 2vw, 2.5rem);
		overflow: hidden;
		padding-block: 0.2em;
		margin-block: calc(var(--title-gap) - 0.2em) -0.2em;
	}

	@media (prefers-reduced-motion: no-preference) {
		:global(html:not([data-intro='seen'])) .bio {
			animation: drop var(--d-bio) var(--ease-out-expo) var(--t-bio) both;
		}
	}

	@keyframes drop {
		from {
			transform: translateY(-104%);
		}
	}
</style>
