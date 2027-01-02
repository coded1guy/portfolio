<!--
	What search engines and link previews read about a page: its title and
	description, its one address, the card a shared link shows (Open Graph, which
	WhatsApp, LinkedIn and Slack read, and X's own tags), and what the page is
	about, as structured data. Pages still on their way ask to stay out of search.
-->
<script lang="ts">
	import { shareImages, type ShareImage } from '#lib/content/seo.ts';
	import { contact, site } from '#lib/content/site.ts';
	import { jsonLd } from '#lib/seo/schema.ts';

	type Props = {
		/** The whole title, as tabs and search results show it. */
		title: string;
		/** A sentence or two for search results and link previews. */
		description: string;
		/** The page's path, e.g. `/contact`: its canonical address is the site's address plus this. */
		path: string;
		/** The card a shared link shows: the landing page's unless the page has its own. */
		image?: ShareImage;
		/** Keeps the page out of search results, for pages still on their way. */
		noindex?: boolean;
		/** What the page is about, for search engines (schema.org). */
		schema?: object;
	};

	let { title, description, path, image = shareImages.home, noindex = false, schema }: Props = $props();

	const url = $derived(`${site.url}${path}`);
	const card = $derived(`${site.url}${image.src}`);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	{#if noindex}
		<meta name="robots" content="noindex" />
	{:else}
		<link rel="canonical" href={url} />
	{/if}
	<meta property="og:site_name" content={site.name} />
	<meta property="og:type" content="website" />
	<meta property="og:url" content={url} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:image" content={card} />
	<meta property="og:image:width" content={String(image.width)} />
	<meta property="og:image:height" content={String(image.height)} />
	<meta property="og:image:alt" content={image.alt} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:site" content={contact.xHandle} />
	<meta name="twitter:image:alt" content={image.alt} />
	{#if schema}
		<!-- Static data from our own modules, with every `<` escaped. Not a script the browser runs, so the CSP doesn't apply. -->
		{@html jsonLd(schema)}
	{/if}
</svelte:head>
