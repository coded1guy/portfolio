<script lang="ts">
	import ContactPage from '#lib/components/contact/ContactPage.svelte';
	import { contactPage } from '#lib/content/contact.ts';
	import { site } from '#lib/content/site.ts';

	const title = `${contactPage.title} · ${site.name}`;
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={contactPage.description} />
	<link rel="canonical" href="{site.url}/contact" />
	<meta property="og:type" content="website" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={contactPage.description} />
	<meta property="og:url" content="{site.url}/contact" />
</svelte:head>

<ContactPage />
