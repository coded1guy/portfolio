<!-- Storyboard F5: the bio drops in from above its own edge. -->
<script lang="ts">
	let { bio }: { bio: string } = $props();
</script>

<div class="bio-clip mt-6 lg:mt-8">
	<p class="bio max-w-[31em] text-[clamp(1.0625rem,0.95rem+0.35vw,1.25rem)] leading-[1.6] text-ink-soft">{bio}</p>
</div>

<style>
	/* The clip makes the drop a reveal; a little padding keeps descenders. */
	.bio-clip {
		overflow: hidden;
		padding-block: 0.2em;
		margin-block: -0.2em;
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
