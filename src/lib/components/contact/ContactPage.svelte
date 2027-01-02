<!--
	The contact page (Penpot: Pages › 12 · Contact page). A poster: "Let’s talk."
	in very large brand type, what to tell me beside it, and the three ways to
	reach me as a list of big words under hairlines. WhatsApp and email open with
	the message already written. From 1024px it fits one screen, with sizes that
	follow the screen's height too; below that it stacks. Amaranth 50, and it asks
	the nav for glass to match.
-->
<script lang="ts">
	import ArrowIcon from '#lib/components/icons/ArrowIcon.svelte';
	import { channels, contactPage } from '#lib/content/contact.ts';

	const number = (i: number) => String(i + 1).padStart(2, '0');
</script>

<main class="contact" data-surface="amaranth">
	<div class="inner mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-[clamp(2rem,5.5vw,5rem)]">
		<div class="top">
			<div class="head">
				<p class="kicker">{contactPage.overline}</p>
				<h1 class="headline">{contactPage.headline}</h1>
			</div>
			<div class="prompts">
				<h2 id="contact-prompts" class="label">{contactPage.prompts.title}</h2>
				<ol aria-labelledby="contact-prompts">
					{#each contactPage.prompts.items as item, i (item)}
						<li><span class="number" aria-hidden="true">{number(i)}</span>{item}</li>
					{/each}
				</ol>
			</div>
		</div>

		<ul class="channels" aria-label={contactPage.channelsLabel}>
			{#each channels as channel (channel.name)}
				<li>
					<a href={channel.href} target={channel.external ? '_blank' : undefined} rel={channel.external ? 'noopener noreferrer' : undefined}>
						<span class="name">{channel.name}</span>
						<span class="what">{channel.what}</span>
						{#if channel.external}<span class="sr-only">{contactPage.newTab}</span>{/if}
						<span class="arrow" aria-hidden="true"><ArrowIcon /></span>
					</a>
				</li>
			{/each}
		</ul>

		<p class="note">{contactPage.callNote}</p>
	</div>
</main>

<style>
	.contact {
		--hairline: color-mix(in srgb, var(--color-brand) 22%, transparent);
		display: flex;
		min-height: 100svh;
		background: var(--color-amaranth-50);
	}

	.inner {
		display: flex;
		flex-direction: column;
		justify-content: center;
		/* Clears the 72px nav on phones. */
		padding-block: 6.5rem 3.5rem;
	}

	.top {
		display: flex;
		flex-direction: column;
		gap: 2.25rem;
	}

	.head {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.kicker {
		font: 700 0.8125rem / 1.2 var(--font-heading);
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--color-brand);
	}

	/* The two words fill a phone's width, up to 200px type. */
	.headline {
		/* Pulls the L's stem onto the text edge, past its side bearing. */
		margin-left: -0.05em;
		font: 700 min(22vw, 12.5rem) / 0.86 var(--font-heading);
		letter-spacing: -0.055em;
		color: var(--color-brand);
	}

	.prompts {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.label {
		font: 700 0.75rem / 1.2 var(--font-heading);
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--color-ink-soft);
	}

	.prompts ol {
		display: flex;
		flex-direction: column;
		gap: 0.625rem;
	}

	.prompts li {
		display: flex;
		align-items: baseline;
		gap: 1rem;
		font-size: 1.0625rem;
		line-height: 1.4;
		color: var(--color-ink);
	}

	.number {
		flex: none;
		min-width: 1.4em;
		font: 700 0.875rem / 1.3 var(--font-heading);
		color: var(--color-brand);
	}

	.channels {
		margin-top: 2.5rem;
		border-top: 1px solid var(--hairline);
	}

	.channels li {
		border-bottom: 1px solid var(--hairline);
	}

	/* Phones and tablets: the name over what opens, the arrow beside both. */
	.channels a {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		grid-template-areas: 'name arrow' 'what arrow';
		align-items: center;
		column-gap: 1rem;
		row-gap: 0.25rem;
		padding-block: 1.125rem;
		color: var(--color-ink);
	}

	.name {
		grid-area: name;
		font: 700 clamp(2.25rem, 1.75rem + 2.5vw, 4rem) / 1 var(--font-heading);
		letter-spacing: -0.035em;
		transition: color 0.2s;
	}

	.what {
		grid-area: what;
		font-size: 1rem;
		line-height: 1.4;
		color: var(--color-ink-soft);
		overflow-wrap: anywhere;
	}

	.arrow {
		grid-area: arrow;
		display: grid;
		place-items: center;
		width: 2.75rem;
		aspect-ratio: 1;
		border-radius: 50%;
		box-shadow: inset 0 0 0 1.5px var(--color-brand);
		color: var(--color-brand);
		transition:
			background-color 0.2s,
			color 0.2s,
			transform 0.4s var(--ease-out-expo);
	}

	.arrow :global(svg) {
		width: 1.125rem;
		height: 1.125rem;
	}

	/* WhatsApp comes first, with the filled arrow. */
	.channels li:first-child .arrow,
	.channels a:hover .arrow {
		background: var(--color-brand);
		box-shadow: none;
		color: var(--color-page);
	}

	.channels a:hover .name {
		color: var(--color-brand);
	}

	.channels a:hover .arrow {
		transform: translateX(4px);
	}

	.note {
		margin-top: 1.25rem;
		line-height: 1.4;
		color: var(--color-ink-soft);
	}

	/* From 1024px: one screen. The headline and what to tell me share the top row, and sizes follow the screen's height too. */
	@media (min-width: 64rem) {
		.inner {
			padding-block: 5.5rem 2rem;
		}

		.top {
			flex-direction: row;
			align-items: flex-end;
			justify-content: space-between;
			gap: 3.75rem;
		}

		.head {
			flex: none;
			gap: 1rem;
		}

		.headline {
			font-size: min(14vw, 22vh, 12.5rem);
		}

		.prompts {
			flex: 0 1 23.75rem;
			min-width: 17rem;
		}

		.channels {
			margin-top: clamp(1.5rem, 5.3vh, 3rem);
		}

		.channels a {
			grid-template-columns: minmax(0, 1fr) auto auto;
			grid-template-areas: 'name what arrow';
			column-gap: 2.5rem;
			padding-block: clamp(0.625rem, 2.2vh, 1.25rem);
		}

		.name {
			font-size: clamp(2.5rem, 7.1vh, 4rem);
		}

		.what {
			font-size: 1.25rem;
			text-align: right;
		}

		.arrow {
			width: 3.5rem;
		}

		.arrow :global(svg) {
			width: 1.375rem;
			height: 1.375rem;
		}

		.note {
			margin-top: 1.5rem;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.name,
		.arrow {
			transition: none;
		}

		.channels a:hover .arrow {
			transform: none;
		}
	}
</style>
