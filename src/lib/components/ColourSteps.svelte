<script lang="ts">
	import type { Closeness } from '#lib/catalogue/match.js';
	import { colourSheet } from '#lib/colour-sheet.svelte.js';
	import type { Hex } from '#lib/colour/convert.js';
	import { greyscale } from '#lib/greyscale.svelte.js';
	import { m } from '#lib/paraglide/messages.js';
	import PaintMatches from './PaintMatches.svelte';
	import Swatch from './Swatch.svelte';

	interface Props {
		steps: { hex: Hex; label: string }[];
		/** Loosest paint worth showing. */
		within?: Closeness;
	}

	let { steps, within }: Props = $props();
</script>

<ol class="overflow-hidden rounded-xl border bg-card">
	{#each steps as { hex, label }, index (index)}
		<li class="flex min-h-24">
			<button
				type="button"
				aria-label={m.colour_details({ hex })}
				onclick={() => colourSheet.open(hex)}
				class="focus-overlay block w-28 shrink-0 cursor-pointer sm:w-48"
			>
				<Swatch hex={greyscale.shown(hex)} class="h-full rounded-none ring-0" />
			</button>
			<div class="grid min-w-0 grow content-center gap-x-4 gap-y-1 px-4 py-3 sm:grid-cols-2">
				<div class="self-center">
					<h3 class="font-mono font-medium">{hex}</h3>
					<p class="text-sm text-muted-foreground">{label}</p>
				</div>
				<div class="self-center"><PaintMatches {hex} limit={1} {within} /></div>
			</div>
		</li>
	{/each}
</ol>
