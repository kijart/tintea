import type { PaintFilter } from './catalogue/match';
import { inventory } from './inventory/inventory.svelte';
import { brandFilter } from './preferences/brands.svelte';
import { onlyMine } from './preferences/only-mine.svelte';

/** Paints that suggestions may use. Owned paints replace the brands, so that both never clash. */
export const paintFilter = {
	get current(): PaintFilter {
		return onlyMine.on ? { ids: inventory.owned } : { brands: brandFilter.selected };
	}
};
