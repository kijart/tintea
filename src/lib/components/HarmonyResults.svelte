<script lang="ts">
	import type { Hex } from '#lib/colour/convert.js';
	import { harmonyColours, type Harmony } from '#lib/colour/harmony.js';
	import { m } from '#lib/paraglide/messages.js';
	import PaintMatches from './PaintMatches.svelte';
	import Swatch from './Swatch.svelte';

	let { base, harmony }: { base: Hex; harmony: Harmony } = $props();

	const colours = $derived(harmonyColours(base, harmony));
</script>

<section aria-labelledby="result">
	<h2 id="result" class="sr-only">{m.result_title()}</h2>
	<ul class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
		{#each colours as hex, index (index)}
			<li class="overflow-hidden rounded-xl border bg-card">
				<Swatch {hex} class="h-24 rounded-none" />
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
