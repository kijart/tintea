<script lang="ts">
	import { catalogue } from '#lib/catalogue/catalogue.svelte.js';
	import { closestPaints } from '#lib/catalogue/match.js';
	import { colourSheet } from '#lib/colour-sheet.svelte.js';
	import type { Hex } from '#lib/colour/convert.js';
	import { inventory } from '#lib/inventory/inventory.svelte.js';
	import { closenessLabels, paintDetail } from '#lib/labels.js';
	import { m } from '#lib/paraglide/messages.js';
	import { brandFilter } from '#lib/preferences/brands.svelte.js';
	import { onlyMine } from '#lib/preferences/only-mine.svelte.js';
	import Swatch from './Swatch.svelte';

	interface Props {
		hex: Hex;
		limit?: number;
		excludeBrand?: string;
	}

	let { hex, limit = 3, excludeBrand }: Props = $props();

	const matches = $derived(
		closestPaints(hex, catalogue.paints, {
			limit,
			excludeBrand,
			prefer: inventory.owned,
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
	<ul aria-label={m.paints_closest()} class="space-y-1">
		{#each matches as { paint, closeness } (paint.id)}
			<li>
				<button
					type="button"
					onclick={() => colourSheet.openPaint(paint)}
					class="-mx-2 flex w-[calc(100%+1rem)] cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 text-left outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring"
				>
					<Swatch hex={paint.hex} class="size-9" />
					<span class="min-w-0 text-sm">
						<span class="block font-medium">{paint.name}</span>
						<span class="block text-muted-foreground">{paintDetail(paint)}</span>
						<span class="block text-muted-foreground">
							{closenessLabels[closeness]()}{#if inventory.owned.has(paint.id)}
								· <span class="font-medium text-foreground">{m.paint_mine()}</span>
							{/if}
						</span>
					</span>
				</button>
			</li>
		{/each}
	</ul>
{/if}
