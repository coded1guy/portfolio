<!--
	The brand call-to-action link: a large amaranth pill with an arrow that
	nudges on hover. Shared by the review and booking calls to action.
-->
<script lang="ts">
	import ArrowIcon from '#lib/components/icons/ArrowIcon.svelte';

	let { href, label }: { href: string; label: string } = $props();
</script>

<a class="cta-link" {href}>
	{label}
	<ArrowIcon class="size-[1.125rem]" />
</a>

<style>
	.cta-link {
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

	.cta-link:hover {
		background: var(--color-brand-hover);
		transform: translateY(-2px);
		box-shadow: 0 20px 36px -18px rgb(153 0 51 / 0.75);
	}

	.cta-link:active {
		background: var(--color-brand-pressed);
		transform: translateY(0) scale(0.98);
		transition-duration: 0.15s;
	}

	.cta-link :global(svg) {
		transition: transform 0.4s var(--ease-out-expo);
	}

	.cta-link:hover :global(svg) {
		transform: translateX(4px);
	}

	@media (prefers-reduced-motion: reduce) {
		.cta-link,
		.cta-link :global(svg) {
			transition: none;
		}

		.cta-link:hover,
		.cta-link:hover :global(svg) {
			transform: none;
		}
	}
</style>
