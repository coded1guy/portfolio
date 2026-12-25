<!--
	The landing hero and its intro (Penpot storyboard R3 · F1–F7).
	Every element is in its final place from the first paint; the intro is CSS
	animations that play *from* the storyboard states *to* the final layout,
	timed by `timeline`. JS only ends the intro (or skips it) and measures the
	title's glide.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import HeroBio from './HeroBio.svelte';
	import HeroPortrait from './HeroPortrait.svelte';
	import IntroCurtain from './IntroCurtain.svelte';
	import RoleTitle from './RoleTitle.svelte';
	import { hero, roleSequence, site } from '#lib/content/site.ts';
	import { msVars } from '#lib/intro/css.ts';
	import { startIntro } from '#lib/intro/state.ts';
	import { timeline as t } from '#lib/intro/timeline.ts';

	let { onwatch }: { onwatch: () => void } = $props();

	let stage: HTMLElement;

	const intro = msVars({
		't-greeting': t.greeting.start,
		't-greeting-stagger': t.greeting.stagger,
		'd-greeting': t.greeting.duration,
		't-greeting-out': t.greetingOut.start,
		'd-greeting-out': t.greetingOut.duration,
		't-curtain-out': t.curtainOut.start,
		'd-curtain-out': t.curtainOut.duration,
		't-glide': t.glide.start,
		'd-glide': t.glide.duration,
		't-bio': t.bio.start,
		'd-bio': t.bio.duration,
		't-overline': t.overline.start,
		'd-overline': t.overline.duration,
		't-portrait': t.portrait.start,
		'd-portrait': t.portrait.duration,
		't-watch': t.watch.start,
		'd-watch': t.watch.duration
	});

	onMount(() =>
		startIntro({
			// Skipping jumps to the final state; a quick fade makes the jump feel intended.
			onSkip: () => stage.animate?.([{ opacity: 0.4 }, { opacity: 1 }], { duration: 280, easing: 'ease-out' })
		})
	);
</script>

<section data-hero class="relative isolate" style={intro}>
	<IntroCurtain words={hero.greeting} />

	<div
		bind:this={stage}
		class="stage mx-auto grid min-h-svh w-full max-w-[1440px] content-center items-center gap-x-[clamp(2rem,5.5vw,5rem)] gap-y-12 px-5 pt-24 pb-14 sm:px-8 lg:grid-cols-[minmax(0,480fr)_minmax(0,700fr)] lg:px-[clamp(2rem,5.5vw,5rem)] lg:pt-24 lg:pb-12"
	>
		<div class="relative @container lg:order-2">
			<RoleTitle name={site.name} lead={hero.lead} sequence={roleSequence} />
			<HeroBio bio={hero.bio} overline={hero.overline} />
		</div>

		<HeroPortrait alt={hero.photoAlt} watch={hero.watch} {onwatch} class="lg:order-1" />
	</div>
</section>

<style>
	@media (prefers-reduced-motion: reduce) {
		.stage {
			animation: settle-in 0.4s ease-out both;
		}
	}

	@keyframes settle-in {
		from {
			opacity: 0;
		}
	}
</style>
