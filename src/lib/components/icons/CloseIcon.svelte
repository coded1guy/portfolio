<script lang="ts">
	let { class: className = '', thin = false }: { class?: string; /** Matches the thin menu icon. */ thin?: boolean } = $props();
</script>

<svg class={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width={thin ? 0.85 : 1.75} stroke-linecap="round" aria-hidden="true">
	<path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
</svg>
