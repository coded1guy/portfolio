<script lang="ts">
	import Experience from '#lib/components/experience/Experience.svelte';
	import Hero from '#lib/components/hero/Hero.svelte';
	import Problems from '#lib/components/problems/Problems.svelte';
	import ReviewCta from '#lib/components/review/ReviewCta.svelte';
	import Services from '#lib/components/services/Services.svelte';
	import Skills from '#lib/components/skills/Skills.svelte';
	import TalkCta from '#lib/components/talk/TalkCta.svelte';
	import VideoDialog from '#lib/components/video/VideoDialog.svelte';
	import WorkCta from '#lib/components/work/WorkCta.svelte';
	import { site, video } from '#lib/content/site.ts';

	let player: ReturnType<typeof VideoDialog> | undefined = $state();
</script>

<svelte:head>
	<title>{site.title}</title>
	<meta name="description" content={site.description} />
	<link rel="canonical" href="{site.url}/" />
	<meta property="og:type" content="website" />
	<meta property="og:title" content={site.title} />
	<meta property="og:description" content={site.description} />
	<meta property="og:url" content="{site.url}/" />
</svelte:head>

<main>
	<Hero onwatch={() => player?.show()} />
	<Problems />
	<ReviewCta />
	<Services />
	<TalkCta />
	<Experience />
	<Skills />
	<WorkCta />
</main>

<VideoDialog bind:this={player} {...video} />
