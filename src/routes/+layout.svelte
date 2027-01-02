<script lang="ts">
	import '../app.css';
	import { page } from '$app/state';
	import nunitoSans from '#lib/assets/fonts/nunito-sans-var-latin.woff2';
	import SiteFooter from '#lib/components/footer/SiteFooter.svelte';
	import SiteNav from '#lib/components/nav/SiteNav.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<!--
		Plain files at fixed addresses, which search results need for the site's icon
		(an inlined icon can't be fetched). The .ico is for browsers and tools that ask
		for it by name; its size keeps browsers on the SVG.
	-->
	<link rel="icon" href="/favicon.ico" sizes="48x48" />
	<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
	<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
	<!-- The heading font is on screen from the first frame. -->
	<link rel="preload" href={nunitoSans} as="font" type="font/woff2" crossorigin="anonymous" />
</svelte:head>

<SiteNav pathname={page.url.pathname} />

{@render children()}

<SiteFooter pathname={page.url.pathname} />
