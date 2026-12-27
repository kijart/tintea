<script lang="ts">
	import { colourSheet } from '#lib/colour-sheet.svelte.js';
	import type { Hex } from '#lib/colour/convert.js';
	import { harmonyColours, type Harmony } from '#lib/colour/harmony.js';
	import { greyscale } from '#lib/greyscale.svelte.js';
	import { m } from '#lib/paraglide/messages.js';
	import GreyscaleSwitch from './GreyscaleSwitch.svelte';
	import PaintMatches from './PaintMatches.svelte';
	import Swatch from './Swatch.svelte';

	let { base, harmony }: { base: Hex; harmony: Harmony } = $props();

	const colours = $derived(harmonyColours(base, harmony));
</script>

<section aria-labelledby="result" class="space-y-4">
	<h2 id="result" class="sr-only">{m.result_title()}</h2>
	<GreyscaleSwitch />
	<ul class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
		{#each colours as hex, index (index)}
			<li class="overflow-hidden rounded-xl border bg-card">
				<button
					type="button"
					aria-label={m.colour_details({ hex })}
					onclick={() => colourSheet.open(hex)}
					class="focus-overlay block w-full cursor-pointer"
				>
					<Swatch hex={greyscale.shown(hex)} class="h-24 rounded-none" />
				</button>
				<div class="space-y-3 p-4">
					<div class="flex items-baseline justify-between">
						<h3 class="font-mono font-medium">{hex}</h3>
						{#if index === 0}
							<p class="text-sm text-muted-foreground">{m.base_colour()}</p>
						{/if}
					</div>
					<PaintMatches {hex} />
				</div>
			</li>
		{/each}
	</ul>
</section>
