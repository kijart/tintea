<script lang="ts">
	import TriangleAlert from '@lucide/svelte/icons/triangle-alert';
	import { findBridge } from '#lib/catalogue/bridge.js';
	import { catalogue } from '#lib/catalogue/catalogue.svelte.js';
	import { colourSheet } from '#lib/colour-sheet.svelte.js';
	import type { Hex } from '#lib/colour/convert.js';
	import { inventory } from '#lib/inventory/inventory.svelte.js';
	import { paintDetail } from '#lib/labels.js';
	import { paintFilter } from '#lib/paint-filter.svelte.js';
	import { m } from '#lib/paraglide/messages.js';
	import Swatch from './Swatch.svelte';
	import { Button } from './ui/button/index.js';

	let { a, b, onbridge }: { a: Hex; b: Hex; onbridge: (via: Hex) => void } = $props();

	const ready = $derived(catalogue.status === 'ready' && inventory.status !== 'loading');
	const bridge = $derived(ready ? findBridge(a, b, catalogue.paints, paintFilter.current) : null);
</script>

<div class="space-y-3 rounded-xl border p-4">
	<div class="flex gap-3">
		<TriangleAlert class="mt-0.5 size-5 shrink-0" aria-hidden="true" />
		<div>
			<p class="font-medium">{m.muddy_title()}</p>
			<p class="text-sm text-muted-foreground">
				{bridge ? m.muddy_bridge() : ready ? m.muddy_no_bridge() : m.muddy_hint()}
			</p>
		</div>
	</div>
	{#if bridge}
		<div class="flex flex-wrap items-center gap-3">
			<button
				type="button"
				onclick={() => colourSheet.openPaint(bridge)}
				class="-m-1 flex min-h-11 min-w-0 cursor-pointer items-center gap-3 rounded-lg p-1 pr-3 text-left text-sm outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring"
			>
				<Swatch hex={bridge.hex} class="size-9" />
				<span class="min-w-0">
					<span class="block font-medium">{bridge.name}</span>
					<span class="block text-muted-foreground">{paintDetail(bridge)}</span>
				</span>
			</button>
			<Button variant="outline" onclick={() => onbridge(bridge.hex)}>{m.muddy_use()}</Button>
		</div>
	{/if}
</div>
