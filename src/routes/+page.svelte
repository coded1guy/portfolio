<script lang="ts">
	import Experience from '#lib/components/experience/Experience.svelte';
	import Hero from '#lib/components/hero/Hero.svelte';
	import Problems from '#lib/components/problems/Problems.svelte';
	import ReviewCta from '#lib/components/review/ReviewCta.svelte';
	import Seo from '#lib/components/seo/Seo.svelte';
	import Services from '#lib/components/services/Services.svelte';
	import Skills from '#lib/components/skills/Skills.svelte';
	import TalkCta from '#lib/components/talk/TalkCta.svelte';
	import VideoDialog from '#lib/components/video/VideoDialog.svelte';
	import WorkCta from '#lib/components/work/WorkCta.svelte';
	import { site, video } from '#lib/content/site.ts';
	import { homeSchema } from '#lib/seo/schema.ts';

	let player: ReturnType<typeof VideoDialog> | undefined = $state();
</script>

<Seo title={site.title} description={site.description} path="/" schema={homeSchema} />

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
