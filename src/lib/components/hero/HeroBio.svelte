<!-- Storyboard F5: the bio drops in from above its own edge, then the location line fades up. -->
<script lang="ts">
	let { bio, overline }: { bio: string; overline: string } = $props();
</script>

<div class="mt-6 lg:mt-8">
	<div class="bio-clip">
		<p class="bio max-w-[31em] text-[clamp(1.0625rem,0.95rem+0.35vw,1.25rem)] leading-[1.6] text-ink-soft">{bio}</p>
	</div>
	<p class="location mt-5 font-heading text-xs font-bold tracking-[0.12em] text-brand uppercase">{overline}</p>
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

		:global(html:not([data-intro='seen'])) .location {
			animation: fade-up var(--d-overline) var(--ease-out-expo) var(--t-overline) both;
		}
	}

	@keyframes drop {
		from {
			transform: translateY(-104%);
		}
	}

	@keyframes fade-up {
		from {
			opacity: 0;
			transform: translateY(8px);
		}
	}
</style>
