<script lang="ts">
	import { page } from '$app/state';
	import { pageTitle } from '#lib/content/site.ts';
</script>

<svelte:head>
	<title>{pageTitle(String(page.status))}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<main class="mx-auto grid min-h-svh max-w-[1440px] content-center gap-4 px-5 sm:px-8 lg:px-[clamp(2rem,5.5vw,5rem)]">
	<h1 class="font-heading text-[clamp(4rem,14vw,10rem)] leading-none font-extralight tracking-[-0.04em]">{page.status}</h1>
	<p class="text-lg text-ink-soft">{page.status === 404 ? 'This page does not exist.' : 'Something went wrong.'}</p>
	<p><a class="font-heading font-semibold text-brand underline-offset-4 hover:underline" href="/">Back to the start</a></p>
</main>
