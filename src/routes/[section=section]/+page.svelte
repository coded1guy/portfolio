<script lang="ts">
	import { site } from '#lib/content/site.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>{data.label} · {site.name}</title>
	<meta name="description" content="{data.label} · {site.name}. This page is on its way." />
</svelte:head>

<main class="mx-auto grid min-h-svh max-w-[1440px] content-center gap-4 px-5 sm:px-8 lg:px-[clamp(2rem,5.5vw,5rem)]">
	<h1 class="font-heading text-[clamp(3rem,10vw,8rem)] leading-none font-extralight tracking-[-0.04em]">{data.label}</h1>
	<p class="text-lg text-ink-soft">This page is on its way.</p>
	<p><a class="font-heading font-semibold text-brand underline-offset-4 hover:underline" href="/">Back to the start</a></p>
</main>
