<!--
	Storyboard F6: the photo slides in from the left behind its rounded frame
	while it settles from a slight zoom; then the watch button rises.
-->
<script lang="ts">
	import WatchButton from './WatchButton.svelte';
	import avif480 from '#lib/assets/photo/emmanuel-480.avif';
	import avif720 from '#lib/assets/photo/emmanuel-720.avif';
	import avif960 from '#lib/assets/photo/emmanuel-960.avif';
	import webp480 from '#lib/assets/photo/emmanuel-480.webp';
	import webp720 from '#lib/assets/photo/emmanuel-720.webp';
	import webp960 from '#lib/assets/photo/emmanuel-960.webp';
	import jpg960 from '#lib/assets/photo/emmanuel-960.jpg';

	let {
		alt,
		watch,
		onwatch,
		class: className = ''
	}: {
		alt: string;
		watch: { label: string; hint: string };
		onwatch: () => void;
		class?: string;
	} = $props();

	const sizes = '(min-width: 1024px) min(30rem, 53svh), (min-width: 640px) 26rem, calc(100vw - 2.5rem)';
</script>

<div class={['flex flex-col items-start gap-7', className]}>
	<figure class="portrait w-full max-w-[26rem] overflow-hidden rounded-3xl lg:max-w-[min(30rem,53svh)]">
		<picture class="slide block size-full">
			<source type="image/avif" srcset="{avif480} 480w, {avif720} 720w, {avif960} 960w" {sizes} />
			<source type="image/webp" srcset="{webp480} 480w, {webp720} 720w, {webp960} 960w" {sizes} />
			<img src={jpg960} {alt} width="480" height="560" decoding="async" class="settle size-full object-cover" />
		</picture>
	</figure>

	<div class="rise">
		<WatchButton label={watch.label} hint={watch.hint} onclick={onwatch} />
	</div>
</div>

<style>
	.portrait {
		aspect-ratio: 480 / 560;
		isolation: isolate; /* keeps the rounded clip on the moving layers */
	}

	@media (prefers-reduced-motion: no-preference) {
		:global(html:not([data-intro='seen'])) .slide {
			animation: slide-in var(--d-portrait) var(--ease-out-expo) var(--t-portrait) both;
		}

		:global(html:not([data-intro='seen'])) .settle {
			animation: settle var(--d-portrait) var(--ease-out-quint) var(--t-portrait) both;
		}

		:global(html:not([data-intro='seen'])) .rise {
			animation: rise var(--d-watch) var(--ease-out-expo) var(--t-watch) both;
		}
	}

	@keyframes slide-in {
		from {
			transform: translateX(-120%); /* clears the 1.2× zoom of the image inside */
		}
	}

	@keyframes settle {
		from {
			transform: scale(1.2);
		}
	}

	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(16px);
		}
	}
</style>
