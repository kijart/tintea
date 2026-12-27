<script lang="ts">
	import { catalogue } from '#lib/catalogue/catalogue.svelte.js';
	import { closestPaints } from '#lib/catalogue/match.js';
	import type { Hex } from '#lib/colour/convert.js';
	import { inventory } from '#lib/inventory/inventory.svelte.js';
	import { closenessLabels } from '#lib/labels.js';
	import { m } from '#lib/paraglide/messages.js';
	import { brandFilter } from '#lib/preferences/brands.svelte.js';
	import { onlyMine } from '#lib/preferences/only-mine.svelte.js';
	import Swatch from './Swatch.svelte';

	let { hex, limit = 3 }: { hex: Hex; limit?: number } = $props();

	const matches = $derived(
		closestPaints(hex, catalogue.paints, {
			limit,
			...(onlyMine.on ? { ids: inventory.owned } : { brands: brandFilter.selected })
		})
	);
</script>

{#if catalogue.status === 'error'}
	<p class="text-sm text-muted-foreground">{m.paints_unavailable()}</p>
{:else if catalogue.status !== 'ready' || (onlyMine.on && inventory.status === 'loading')}
	<p class="text-sm text-muted-foreground">{m.paints_loading()}</p>
{:else if matches.length === 0}
	<p class="text-sm text-muted-foreground">
		{onlyMine.on && inventory.owned.size === 0 ? m.paints_none_owned() : m.paints_none_close()}
	</p>
{:else}
	<ul aria-label={m.paints_closest()} class="space-y-3">
		{#each matches as { paint, closeness } (paint.id)}
			<li class="flex items-center gap-3">
				<Swatch hex={paint.hex} class="size-9" />
				<div class="min-w-0 text-sm">
					<p class="font-medium">{paint.name}</p>
					<p class="text-muted-foreground">
						{[paint.brand, paint.set, paint.code].filter(Boolean).join(' · ')}
					</p>
					<p class="text-muted-foreground">{closenessLabels[closeness]()}</p>
				</div>
			</li>
		{/each}
	</ul>
{/if}
