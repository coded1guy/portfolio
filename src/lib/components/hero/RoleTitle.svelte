<!--
	"I am a [Backend] [Engineer]". It sits in its column from the start; during
	the intro a transform centres and enlarges it (storyboard F3), and at the
	glide step it animates back into place (F5). The offset is measured here.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import Die from './Die.svelte';
	import { computeGlide, type Glide } from '#lib/intro/glide.ts';
	import { buildDice, type Role } from '#lib/intro/roles.ts';
	import { introSeen } from '#lib/intro/state.ts';
	import { timeline } from '#lib/intro/timeline.ts';

	let {
		name,
		lead,
		sequence
	}: {
		/** Read out to screen readers before the title, since the greeting is decorative. */
		name: string;
		lead: string;
		sequence: readonly Role[];
	} = $props();

	const dice = $derived(buildDice(sequence));
	const finalRole = $derived(dice.map((die) => die.finalText).join(' '));

	let title: HTMLElement;
	let glide: Glide = $state({ x: 0, y: 0, s: 1 });

	function measure() {
		const parent = title.offsetParent;
		if (introSeen() || !(parent instanceof HTMLElement)) return;
		const box = parent.getBoundingClientRect();
		const widths = [...title.querySelectorAll<HTMLElement>('[data-measure]')].map((node) => node.offsetWidth);
		glide = computeGlide({
			vw: window.innerWidth,
			vh: window.innerHeight,
			left: box.left + title.offsetLeft,
			top: box.top + title.offsetTop,
			height: title.offsetHeight,
			textWidth: Math.max(0, ...widths),
			dieWidth: title.querySelector<HTMLElement>('[data-die]')?.offsetWidth ?? 0
		});
	}

	onMount(() => {
		if (introSeen()) return;
		let mounted = true;
		measure();
		// Fonts can change the measurements; so can a resize while the intro plays.
		document.fonts.ready.then(() => mounted && measure());
		window.addEventListener('resize', measure);
		return () => {
			mounted = false;
			window.removeEventListener('resize', measure);
		};
	});
</script>

<h1
	bind:this={title}
	class="role-title"
	style:--glide-x="{glide.x}px"
	style:--glide-y="{glide.y}px"
	style:--glide-s={glide.s}
>
	<span class="sr-only">Hi, I am {name}. </span>
	<span class="lead" data-measure>{lead}</span>
	<span class="sr-only">{finalRole}</span>
	<span class="dice" aria-hidden="true">
		{#each dice as die, i (i)}
			<Die {...die} lag={i * timeline.roll.lag} />
		{/each}
	</span>
</h1>

<style>
	.role-title {
		position: relative;
		width: fit-content;
		transform-origin: 0 0;
		font-family: var(--font-heading);
	}

	.lead {
		display: block;
		width: fit-content;
		margin-bottom: 0.3em;
		font-weight: 300;
		font-size: clamp(1.375rem, 4.6cqi, 2.125rem);
		line-height: 1.15;
		letter-spacing: -0.03em;
		color: var(--color-ink-soft);
	}

	.dice {
		display: flex; /* a flex column, so the dice's intro margins never collapse */
		flex-direction: column;
		font-weight: 200;
		font-size: min(16cqi, 8rem);
		line-height: 1.05;
		letter-spacing: -0.039em;
		color: var(--color-ink);
	}

	/* Desktop screens also cap by height so the whole hero fits the viewport. */
	@media (min-width: 1024px) {
		.dice {
			font-size: min(16cqi, 14svh, 8rem);
		}
	}

	@media (prefers-reduced-motion: no-preference) {
		:global(html:not([data-intro='seen'])) .role-title {
			animation: glide var(--d-glide) var(--ease-in-out-quart) var(--t-glide) both;
		}
	}

	@keyframes glide {
		from {
			transform: translate(var(--glide-x), var(--glide-y)) scale(var(--glide-s));
		}
	}
</style>
