<script lang="ts">
	let { class: className = '', back = false }: { class?: string; /** Points left instead of right. */ back?: boolean } = $props();
</script>

<svg class={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
	<path d={back ? 'M13 8H3M7 4L3 8l4 4' : 'M3 8h10M9 4l4 4-4 4'} />
</svg>
