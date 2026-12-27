import { SvelteSet } from 'svelte/reactivity';
import { openInventoryDatabase, type InventoryDatabase } from './database';

/**
 * Paints owned by the person using the app. Only identifiers are kept, including those that a
 * newer catalogue no longer has.
 */
export class Inventory {
	/** `unsaved`: storage failed, so changes last until the page closes. */
	status = $state<'loading' | 'ready' | 'unsaved'>('loading');
	readonly #owned = new SvelteSet<string>();
	readonly #open: () => Promise<InventoryDatabase>;
	#database: Promise<InventoryDatabase> | undefined;
	#queue = Promise.resolve();

	constructor(open: () => Promise<InventoryDatabase>) {
		this.#open = open;
	}

	get owned(): ReadonlySet<string> {
		return this.#owned;
	}

	/** Also picks up changes made in other tabs. */
	load(): Promise<void> {
		return this.#enqueue(async () => {
			const saved = await this.#stored((database) => database.getAllKeys('owned'));
			if (saved) this.#show(saved);
		});
	}

	toggle(id: string): Promise<void> {
		return this.#enqueue(async () => {
			if (this.#owned.has(id)) {
				await this.#stored((database) => database.delete('owned', id));
				this.#owned.delete(id);
			} else {
				await this.#add([id]);
			}
		});
	}

	add(ids: readonly string[]): Promise<void> {
		return this.#enqueue(() => this.#add(ids));
	}

	replace(ids: readonly string[]): Promise<void> {
		return this.#enqueue(async () => {
			if (this.#owned.size === 0 && ids.length) requestPersistence();
			await this.#stored((database) => write(database, ids, true));
			this.#show(ids);
		});
	}

	async #add(ids: readonly string[]) {
		const added = ids.filter((id) => !this.#owned.has(id));
		if (this.#owned.size === 0 && added.length) requestPersistence();
		await this.#stored((database) => write(database, added, false));
		for (const id of added) this.#owned.add(id);
	}

	#show(ids: readonly string[]) {
		this.#owned.clear();
		for (const id of ids) this.#owned.add(id);
	}

	/** One change at a time, so that a refresh never overwrites a change in progress. */
	#enqueue(change: () => Promise<void>): Promise<void> {
		return (this.#queue = this.#queue.then(change));
	}

	/** After the first failure storage is left alone and the app goes on in memory. */
	async #stored<T>(action: (database: InventoryDatabase) => Promise<T>): Promise<T | undefined> {
		if (this.status === 'unsaved') return undefined;
		try {
			const result = await action(await (this.#database ??= this.#open()));
			this.status = 'ready';
			return result;
		} catch (error) {
			console.error(error);
			this.status = 'unsaved';
			return undefined;
		}
	}
}

async function write(database: InventoryDatabase, ids: readonly string[], clear: boolean) {
	const transaction = database.transaction('owned', 'readwrite');
	// Rejects when aborted below, where the original error is the useful one.
	transaction.done.catch(() => undefined);
	try {
		if (clear) await transaction.store.clear();
		const addedAt = new Date().toISOString();
		for (const id of ids) await transaction.store.put({ id, addedAt });
		await transaction.done;
	} catch (error) {
		try {
			transaction.abort();
		} catch {
			// Already finished.
		}
		throw error;
	}
}

/** Lowers the chance of the browser clearing the data by itself. A refusal changes nothing. */
function requestPersistence() {
	void navigator.storage?.persist?.().catch(() => undefined);
}

export const inventory = new Inventory(openInventoryDatabase);
