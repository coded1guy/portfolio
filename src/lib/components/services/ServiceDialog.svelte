<!--
	One service in a lightbox (Penpot: Pages › 03 · Services, "lightbox"). A
	native <dialog> gives focus trapping, Esc to close and an inert page. Left:
	what you get and how it works; right, on the section's sky blue: the proof.
	The pager (or the arrow keys) moves between services without closing, the
	content sliding the way you went. Below 896px it is a full-height sheet
	that slides up, with the proof straight after the intro. Nothing is
	rendered until it first opens, which keeps the page light.
-->
<script lang="ts">
	import { tick } from 'svelte';
	import ArrowIcon from '#lib/components/icons/ArrowIcon.svelte';
	import CloseIcon from '#lib/components/icons/CloseIcon.svelte';
	import { services, steps, type Service } from '#lib/content/services.ts';
	import { cycle } from '#lib/problems/cycle.ts';

	let dialog: HTMLDialogElement;
	let panel: HTMLElement | undefined = $state();
	let closeButton: HTMLButtonElement | undefined = $state();
	let index = $state(-1);
	/** Which way the content arrives: rising on open, sliding in from the side when paging. */
	let dir = $state<'open' | 'next' | 'prev'>('open');

	const service = $derived(services[index] as Service | undefined);
	const pad = (n: number) => String(n).padStart(2, '0');
	const total = pad(services.length);

	export async function show(at: number) {
		index = at;
		dir = 'open';
		dialog.showModal();
		await tick();
		panel?.scrollTo(0, 0);
		closeButton?.focus();
	}

	export function close() {
		dialog.close();
	}

	function step(delta: number) {
		index = cycle(index, delta, services.length);
		dir = delta > 0 ? 'next' : 'prev';
		panel?.scrollTo({ top: 0, behavior: 'smooth' });
	}

	/** Back to the card of the service on screen, which may not be the one that opened it. */
	function onclose() {
		document.getElementById(`service-card-${index + 1}`)?.focus();
	}

	// A click on the dim area around the panel (the dialog itself) closes it.
	function onclick(event: MouseEvent) {
		if (event.target === dialog) close();
	}

	function onkeydown(event: KeyboardEvent) {
		if (event.key === 'ArrowRight') step(1);
		else if (event.key === 'ArrowLeft') step(-1);
		else return;
		event.preventDefault();
	}
</script>

<dialog bind:this={dialog} id="service-dialog" class="service-dialog" aria-labelledby="service-title" {onclose} {onclick} {onkeydown}>
	{#if service}
		<div bind:this={panel} class="panel" data-dir={dir}>
			<div class="controls">
				<span class="count" aria-hidden="true">Service {pad(index + 1)} of {total}</span>
				<span class="sr-only" aria-live="polite">{service.title}, service {index + 1} of {services.length}</span>
				<div class="buttons">
					<button type="button" class="ctl" aria-label="Previous service" onclick={() => step(-1)}>
						<ArrowIcon back class="size-4" />
					</button>
					<button type="button" class="ctl" aria-label="Next service" onclick={() => step(1)}>
						<ArrowIcon class="size-4" />
					</button>
					<button bind:this={closeButton} type="button" class="ctl close" aria-label="Close" onclick={close}>
						<CloseIcon class="size-4" />
					</button>
				</div>
			</div>

			{#key index}
				<div class="head anim" style:--k={0}>
					<h2 id="service-title" class="title">{service.title}</h2>
					<p class="intro">{service.intro}</p>
				</div>

				<aside class="proof anim" style:--k={1} aria-labelledby="service-proof-label">
					<p class="label" id="service-proof-label">Proof</p>
					<p class="stat">{service.stat}</p>
					<p class="context">{service.context}</p>
					<h3 class="label">What I’ve done</h3>
					<ul class="done">
						{#each service.done as item (item)}
							<li>{item}</li>
						{/each}
					</ul>
					{#if service.providers}
						<h3 class="label">Providers I’ve worked with</h3>
						<ul class="providers">
							{#each service.providers as name (name)}
								<li>{name}</li>
							{/each}
						</ul>
					{/if}
				</aside>

				<section class="get anim" style:--k={2} aria-labelledby="service-get-label">
					<h3 class="label" id="service-get-label">What you get</h3>
					<ul class="checks">
						{#each service.get as item (item)}
							<li>
								<svg class="check" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
									<path d="M3 8.5l3.2 3L13 4.5" />
								</svg>
								{item}
							</li>
						{/each}
					</ul>
				</section>

				<section class="how anim" style:--k={3} aria-labelledby="service-how-label">
					<h3 class="label" id="service-how-label">How it works</h3>
					<ol class="steps">
						{#each steps as s, n (s.title)}
							<li>
								<span class="step-title">{n + 1} · {s.title}</span>
								<span class="step-text">{s.text}</span>
							</li>
						{/each}
					</ol>
				</section>
			{/key}

			<div class="cta-wrap">
				<a class="cta" href="/contact">Start a conversation <ArrowIcon class="size-4" /></a>
			</div>
		</div>
	{/if}
</dialog>

<style>
	.service-dialog {
		position: fixed;
		inset: 0;
		width: 100%;
		height: 100dvh;
		max-width: none;
		max-height: none;
		margin: 0;
		padding: 0;
		display: grid;
		align-items: end;
		border: 0;
		background: rgb(31 32 31 / 0.55);
		color: var(--color-ink);
		opacity: 0;
		transition:
			opacity 0.35s var(--ease-out-quint),
			overlay 0.35s allow-discrete,
			display 0.35s allow-discrete;
	}

	.service-dialog:not([open]) {
		display: none;
	}

	.service-dialog[open] {
		opacity: 1;
	}

	.service-dialog::backdrop {
		background: transparent;
	}

	/* Phones and tablets: a sheet that slides up, everything in one column. */
	.panel {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-areas: 'controls' 'head' 'proof' 'get' 'how' 'cta';
		align-content: start;
		height: calc(100dvh - 0.75rem);
		overflow-y: auto;
		overscroll-behavior: contain;
		border-radius: 1.25rem 1.25rem 0 0;
		background: #fff;
		transform: translateY(100%);
		transition: transform 0.5s var(--ease-out-expo);
	}

	.service-dialog[open] .panel {
		transform: none;
	}

	@starting-style {
		.service-dialog[open] {
			opacity: 0;
		}

		.service-dialog[open] .panel {
			transform: translateY(100%);
		}
	}

	.controls {
		grid-area: controls;
		position: sticky;
		top: 0;
		z-index: 2;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.875rem 1.25rem;
		background: color-mix(in srgb, #fff 92%, transparent);
		backdrop-filter: blur(12px);
	}

	.count {
		padding: 0.25rem 0.625rem;
		border-radius: 999px;
		background: var(--color-taupe-100);
		font: 700 0.6875rem / 1.4 var(--font-heading);
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--color-ink-soft);
	}

	.buttons {
		display: flex;
		gap: 0.5rem;
	}

	.ctl {
		display: grid;
		place-items: center;
		width: 2.5rem;
		height: 2.5rem;
		border: 1px solid var(--color-line);
		border-radius: 999px;
		background: #fff;
		color: var(--color-ink);
		transition:
			border-color 0.2s,
			transform 0.3s var(--ease-out-expo);
	}

	.ctl:hover {
		border-color: var(--color-ink);
		transform: translateY(-1px);
	}

	.close {
		border-color: var(--color-ink);
		background: var(--color-ink);
		color: var(--color-page);
	}

	.head {
		grid-area: head;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding: 0.75rem 1.25rem 1.25rem;
	}

	.title {
		font: 700 clamp(1.625rem, 1.2rem + 1.8vw, 2.375rem) / 1.12 var(--font-heading);
		letter-spacing: -0.02em;
		text-wrap: balance;
	}

	.intro {
		font-size: 1rem;
		line-height: 1.6;
		color: var(--color-ink-soft);
	}

	.label {
		margin-bottom: 0.625rem;
		font: 700 0.75rem / 1.2 var(--font-heading);
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--color-brand);
	}

	.proof {
		grid-area: proof;
		margin: 0 1.25rem 0.5rem;
		padding: 1.25rem;
		border-radius: 1rem;
		background: var(--color-sky-100);
	}

	.proof .label {
		margin-bottom: 0.375rem;
	}

	.stat {
		font: 700 1.5rem / 1.15 var(--font-heading);
		letter-spacing: -0.015em;
	}

	.context {
		margin: 0.25rem 0 1.25rem;
		font-size: 0.875rem;
		line-height: 1.45;
		color: var(--color-ink-soft);
	}

	.done {
		display: flex;
		flex-direction: column;
		gap: 0.625rem;
		margin-bottom: 1.25rem;
	}

	.done li {
		padding-left: 0.75rem;
		border-left: 3px solid var(--color-brand);
		font-size: 0.875rem;
		line-height: 1.5;
	}

	.done:last-child {
		margin-bottom: 0;
	}

	.providers {
		display: flex;
		flex-wrap: wrap;
		gap: 0.375rem;
	}

	.providers li {
		padding: 0.25rem 0.625rem;
		border-radius: 999px;
		background: #fff;
		font: 600 0.75rem / 1.4 var(--font-heading);
		color: var(--color-ink-soft);
	}

	.get {
		grid-area: get;
		padding: 1.25rem 1.25rem 0;
	}

	.checks {
		display: flex;
		flex-direction: column;
		gap: 0.625rem;
	}

	.checks li {
		display: flex;
		gap: 0.75rem;
		font-size: 0.9375rem;
		line-height: 1.5;
	}

	.check {
		flex: 0 0 1rem;
		height: 1rem;
		margin-top: 0.1875rem;
		color: var(--color-green-700);
	}

	.how {
		grid-area: how;
		padding: 1.5rem 1.25rem 1.5rem;
	}

	.steps {
		display: grid;
		gap: 0.5rem;
	}

	.steps li {
		display: flex;
		flex-direction: column;
		gap: 0.125rem;
		padding: 0.75rem 0.875rem;
		border-radius: 0.75rem;
		background: var(--color-taupe-100);
	}

	.step-title {
		font: 700 0.875rem / 1.4 var(--font-heading);
	}

	.step-text {
		font-size: 0.8125rem;
		line-height: 1.4;
		color: var(--color-ink-soft);
	}

	.cta-wrap {
		grid-area: cta;
		position: sticky;
		bottom: 0;
		padding: 1rem 1.25rem calc(1rem + env(safe-area-inset-bottom));
		background: linear-gradient(to top, #fff 70%, transparent);
	}

	.cta {
		display: inline-flex;
		align-items: center;
		gap: 0.625rem;
		padding: 0.8125rem 1.375rem;
		border-radius: 999px;
		background: var(--color-brand);
		font: 700 0.9375rem / 1.2 var(--font-heading);
		color: var(--color-page);
		transition:
			background-color 0.2s,
			transform 0.3s var(--ease-out-expo);
	}

	.cta:hover {
		background: var(--color-brand-hover);
		transform: translateY(-1px);
	}

	.cta :global(svg) {
		transition: transform 0.4s var(--ease-out-expo);
	}

	.cta:hover :global(svg) {
		transform: translateX(3px);
	}

	@media (min-width: 40rem) {
		.steps {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}

	/* 896px and up: a centred lightbox, proof in its own sky-blue column on the right (660 : 380). */
	@media (min-width: 56rem) {
		.service-dialog {
			place-items: center;
			padding: clamp(1rem, 3vh, 2rem) 2rem;
		}

		.panel {
			--split: 63.4615%;
			grid-template-columns: minmax(0, 660fr) minmax(0, 380fr);
			grid-template-rows: auto auto auto auto 1fr auto;
			grid-template-areas:
				'controls controls'
				'head proof'
				'get proof'
				'how proof'
				'. proof'
				'. cta';
			width: min(65rem, 100%);
			height: auto;
			max-height: min(44rem, calc(100dvh - clamp(2rem, 6vh, 4rem)));
			border-radius: 1.75rem;
			background: linear-gradient(to right, #fff var(--split), var(--color-sky-100) var(--split));
			box-shadow: 0 40px 80px -40px rgb(31 32 31 / 0.5);
			transform: translateY(16px) scale(0.97);
			transition: transform 0.5s var(--ease-out-expo);
		}

		@starting-style {
			.service-dialog[open] .panel {
				transform: translateY(16px) scale(0.97);
			}
		}

		.controls {
			padding: clamp(1.25rem, 3.6vh, 2rem) 2.5rem 0 3rem;
			background: transparent;
			backdrop-filter: none;
		}

		.head {
			padding: clamp(0.75rem, 2.6vh, 1.5rem) 3rem clamp(1rem, 2.6vh, 1.5rem);
		}

		.get {
			padding: 0.25rem 3rem 0;
		}

		.how {
			padding: clamp(1rem, 2.6vh, 1.5rem) 3rem clamp(1.5rem, 4.4vh, 2.75rem);
		}

		.proof {
			margin: 0;
			padding: clamp(0.75rem, 2.6vh, 1.5rem) 2.5rem 1rem;
			border-radius: 0;
			background: none;
		}

		.cta-wrap {
			position: static;
			padding: 0.5rem 2.5rem clamp(1.25rem, 3.8vh, 2.25rem);
			background: none;
		}
	}

	/* ---------- Paging: the new service slides in from the side you went ---------- */
	.anim {
		animation: svc-rise 0.6s var(--ease-out-expo) calc(0.08s + var(--k) * 55ms) both;
	}

	.panel[data-dir='next'] .anim {
		animation-name: svc-from-right;
		animation-delay: calc(var(--k) * 45ms);
	}

	.panel[data-dir='prev'] .anim {
		animation-name: svc-from-left;
		animation-delay: calc(var(--k) * 45ms);
	}

	@keyframes svc-rise {
		from {
			opacity: 0;
			transform: translateY(14px);
		}
	}

	@keyframes svc-from-right {
		from {
			opacity: 0;
			transform: translateX(28px);
		}
	}

	@keyframes svc-from-left {
		from {
			opacity: 0;
			transform: translateX(-28px);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.service-dialog,
		.panel {
			transition: none;
		}

		.anim {
			animation: none;
		}
	}
</style>
