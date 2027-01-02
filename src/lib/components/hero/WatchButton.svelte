<!-- "Watch who I am". It only opens the video; nothing ever autoplays. -->
<script lang="ts">
	import PlayIcon from '#lib/components/icons/PlayIcon.svelte';

	let { label, hint, onclick }: { label: string; hint: string; onclick: () => void } = $props();
</script>

<button type="button" class="watch group flex items-center gap-4 rounded-full pr-2 text-left" aria-haspopup="dialog" {onclick}>
	<span class="play relative grid size-14 shrink-0 place-items-center rounded-full bg-brand text-snow-50">
		<PlayIcon class="ml-0.5 h-5 w-4" />
	</span>
	<span class="flex flex-col gap-0.5">
		<span class="font-heading text-base leading-snug font-semibold text-ink">{label}</span>
		<span class="text-xs leading-normal text-ink-soft">{hint}</span>
	</span>
</button>

<style>
	.play {
		transition:
			transform 0.4s var(--ease-out-expo),
			background-color 0.2s;
	}

	/* A soft ring that breathes out on hover. */
	.play::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: inherit;
		border: 1.5px solid var(--color-brand);
		opacity: 0;
	}

	.watch:hover .play {
		transform: scale(1.06);
		background-color: var(--color-brand-hover);
	}

	.watch:active .play {
		transform: scale(0.96);
		background-color: var(--color-brand-pressed);
	}

	@media (prefers-reduced-motion: no-preference) {
		.watch:hover .play::after {
			animation: ring 1.4s var(--ease-out-expo) infinite;
		}
	}

	@keyframes ring {
		from {
			opacity: 0.6;
			transform: scale(1);
		}
		to {
			opacity: 0;
			transform: scale(1.55);
		}
	}
</style>
