<script lang="ts">
	import { page } from '$app/state';
</script>

<svelte:head>
	<title>{page.status} · Emmanuel Olubiyi</title>
</svelte:head>

<main>
	<h1>{page.status}</h1>
	<p>{page.status === 404 ? 'This page does not exist.' : 'Something went wrong.'}</p>
	<a href="/">Go home</a>
</main>

<style>
	main {
		min-height: 100dvh;
		display: grid;
		place-content: center;
		text-align: center;
		gap: 0.5rem;
	}
</style>
