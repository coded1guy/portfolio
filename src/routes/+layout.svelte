<script lang="ts">
	import '../app.css';
	import { page } from '$app/state';
	import favicon from '#lib/assets/favicon.svg';
	import nunitoSans from '#lib/assets/fonts/nunito-sans-var-latin.woff2';
	import SiteFooter from '#lib/components/footer/SiteFooter.svelte';
	import SiteNav from '#lib/components/nav/SiteNav.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} type="image/svg+xml" />
	<!-- The heading font is on screen from the first frame. -->
	<link rel="preload" href={nunitoSans} as="font" type="font/woff2" crossorigin="anonymous" />
</svelte:head>

<SiteNav pathname={page.url.pathname} />

{@render children()}

<SiteFooter pathname={page.url.pathname} />
