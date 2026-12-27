import { asset } from '$app/paths';
import { expandCatalogue, type IndexedPaint } from './expand';
import type { CatalogueFile } from './types';

class Catalogue {
	status = $state<'idle' | 'loading' | 'ready' | 'error'>('idle');
	paints = $state.raw<IndexedPaint[]>([]);
	brands = $derived([...new Set(this.paints.map(({ brand }) => brand))]);

	/** Safe to call repeatedly: loads once, and retries only after an error. */
	async load(): Promise<void> {
		if (this.status === 'loading' || this.status === 'ready') return;
		this.status = 'loading';
		try {
			const response = await fetch(asset('catalogue.json'));
			if (!response.ok) throw new Error(`Catalogue request failed: ${response.status}`);
			this.paints = expandCatalogue((await response.json()) as CatalogueFile);
			this.status = 'ready';
		} catch (error) {
			console.error(error);
			this.status = 'error';
		}
	}
}

export const catalogue = new Catalogue();
