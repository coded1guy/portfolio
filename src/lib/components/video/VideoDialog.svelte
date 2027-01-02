<!--
	Storyboard F8: the "Who I am" video in a lightbox. A native <dialog> gives
	focus trapping, Esc to close and an inert page for free. The video never
	autoplays and downloads nothing until someone presses play. Captions are
	there from the player's CC button but start off: the video already shows its
	key words on screen, so on by default they repeat them. Closing returns
	focus to whatever opened it.
-->
<script lang="ts">
	import CloseIcon from '#lib/components/icons/CloseIcon.svelte';
	import PlayIcon from '#lib/components/icons/PlayIcon.svelte';

	let {
		title,
		src,
		captions,
		poster
	}: {
		title: string;
		src?: string;
		captions?: string;
		poster?: string;
	} = $props();

	let dialog: HTMLDialogElement;
	let video: HTMLVideoElement | undefined = $state();
	let opener: HTMLElement | null = null;

	export function show() {
		opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
		dialog.showModal();
	}

	export function close() {
		dialog.close();
	}

	function onclose() {
		video?.pause();
		opener?.focus();
		opener = null;
	}

	// A click on the dim area around the panel (the dialog itself) closes it.
	function onclick(event: MouseEvent) {
		if (event.target === dialog) close();
	}
</script>

<dialog bind:this={dialog} class="lightbox" aria-labelledby="video-title" {onclose} {onclick}>
	<div class="panel mx-auto flex w-full max-w-[65rem] flex-col gap-5">
		<header class="flex items-center justify-between gap-4 text-snow-50">
			<h2 id="video-title" class="font-heading text-base font-semibold">{title}</h2>
			<button type="button" class="close flex items-center gap-2 rounded-full px-3 py-1.5 font-heading text-sm font-semibold" onclick={close}>
				Close <CloseIcon class="size-4" />
			</button>
		</header>

		<div class="player relative aspect-video w-full overflow-hidden rounded-2xl bg-black">
			{#if src}
				<video bind:this={video} class="size-full" controls preload="none" playsinline {poster}>
					<source {src} type="video/mp4" />
					{#if captions}
						<track kind="captions" src={captions} srclang="en" label="English" />
					{/if}
				</video>
			{:else}
				<div class="grid size-full place-content-center justify-items-center gap-5 p-6 text-center">
					<span class="grid size-20 place-items-center rounded-full bg-snow-50/10 text-snow-50" aria-hidden="true">
						<PlayIcon class="ml-1 h-8 w-6" />
					</span>
					<p class="max-w-[28ch] font-heading text-lg text-taupe-300">The video is being recorded. Check back soon.</p>
				</div>
			{/if}
		</div>
	</div>
</dialog>

<style>
	.lightbox {
		position: fixed;
		inset: 0;
		width: 100%;
		height: 100dvh;
		max-width: none;
		max-height: none;
		margin: 0;
		padding: clamp(1rem, 4vw, 3rem);
		display: grid;
		place-items: center;
		border: 0;
		background: rgb(31 32 31 / 0.92);
		color: var(--color-snow-50);
		opacity: 0;
		transition:
			opacity 0.3s var(--ease-out-quint),
			overlay 0.3s allow-discrete,
			display 0.3s allow-discrete;
	}

	.lightbox:not([open]) {
		display: none;
	}

	.lightbox[open] {
		opacity: 1;
	}

	.lightbox::backdrop {
		background: transparent;
	}

	.panel {
		transform: translateY(12px) scale(0.97);
		transition: transform 0.45s var(--ease-out-expo);
	}

	.lightbox[open] .panel {
		transform: none;
	}

	@starting-style {
		.lightbox[open] {
			opacity: 0;
		}

		.lightbox[open] .panel {
			transform: translateY(12px) scale(0.97);
		}
	}

	.close {
		color: var(--color-taupe-300);
		transition:
			color 0.2s,
			background-color 0.2s;
	}

	.close:hover {
		color: var(--color-snow-50);
		background: rgb(255 251 255 / 0.08);
	}

	.player :global(video::cue) {
		font-family: var(--font-body);
	}

	@media (prefers-reduced-motion: reduce) {
		.lightbox,
		.panel {
			transition: none;
		}
	}
</style>
