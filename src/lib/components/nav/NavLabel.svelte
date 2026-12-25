<!--
	A nav label whose weight can change on hover and on the current page
	without nudging its neighbours: an invisible bold copy (hidden from
	assistive tech) reserves the width.
-->
<script lang="ts">
	let { text }: { text: string } = $props();
</script>

<span class="nav-label"><span class="text">{text}</span><span class="reserve" aria-hidden="true">{text}</span></span>

<style>
	.nav-label {
		display: inline-grid;
	}

	.text {
		transition: font-weight 0.35s var(--ease-out-expo);
	}

	.reserve {
		height: 0;
		overflow: hidden;
		visibility: hidden;
		font-weight: var(--nav-label-bold, 700);
		user-select: none;
	}
</style>
