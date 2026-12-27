import { SvelteSet } from 'svelte/reactivity';

type BrandStorage = Pick<Storage, 'getItem' | 'setItem'>;

const KEY = 'tintea:brands';

/** Brands used for suggestions. An empty selection means every brand. */
export class BrandFilter {
	readonly #selected: SvelteSet<string>;
	readonly #storage: () => BrandStorage;

	/** Storage is read through a function because browsers may throw on access. */
	constructor(storage: () => BrandStorage) {
		this.#storage = storage;
		this.#selected = new SvelteSet(this.#restore());
	}

	get selected(): ReadonlySet<string> {
		return this.#selected;
	}

	toggle(brand: string) {
		if (!this.#selected.delete(brand)) this.#selected.add(brand);
		this.#save();
	}

	clear() {
		this.#selected.clear();
		this.#save();
	}

	#restore(): string[] {
		try {
			const saved: unknown = JSON.parse(this.#storage().getItem(KEY) ?? '[]');
			return Array.isArray(saved) && saved.every((brand) => typeof brand === 'string') ? saved : [];
		} catch {
			return [];
		}
	}

	#save() {
		try {
			this.#storage().setItem(KEY, JSON.stringify([...this.#selected]));
		} catch {
			// Storage is blocked or full: the selection lasts until the page closes.
		}
	}
}

export const brandFilter = new BrandFilter(() => localStorage);
