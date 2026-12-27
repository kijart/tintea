<script lang="ts">
	import { colourSheet } from '#lib/colour-sheet.svelte.js';
	import type { Hex } from '#lib/colour/convert.js';
	import { transition } from '#lib/colour/mix.js';
	import { m } from '#lib/paraglide/messages.js';
	import PaintMatches from './PaintMatches.svelte';
	import Swatch from './Swatch.svelte';

	let { a, b, steps }: { a: Hex; b: Hex; steps: number } = $props();

	const mixes = $derived(transition(a, b, steps));

	function shareText(share: number) {
		const to = Math.round(share * 100);
		return m.transition_share({ from: 100 - to, to });
	}
</script>

<ol class="overflow-hidden rounded-xl border bg-card">
	{#each mixes as { hex, share }, index (index)}
		<li class="flex min-h-24">
			<button
				type="button"
				aria-label={m.colour_details({ hex })}
				onclick={() => colourSheet.open(hex)}
				class="focus-overlay block w-28 shrink-0 cursor-pointer sm:w-48"
			>
				<Swatch {hex} class="h-full rounded-none ring-0" />
			</button>
			<div class="grid min-w-0 grow content-center gap-x-4 gap-y-1 px-4 py-3 sm:grid-cols-2">
				<div class="self-center">
					<h3 class="font-mono font-medium">{hex}</h3>
					<p class="text-sm text-muted-foreground">{shareText(share)}</p>
				</div>
				<div class="self-center"><PaintMatches {hex} limit={1} within="close" /></div>
			</div>
		</li>
	{/each}
</ol>
