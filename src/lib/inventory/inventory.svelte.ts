import { SvelteSet } from 'svelte/reactivity';
import { apply, noChanges, read, write } from './changes';
import { openInventoryDatabase, type InventoryDatabase } from './database';

type Channel = Pick<BroadcastChannel, 'onmessage' | 'postMessage'>;

/**
 * Paints owned by the person using the app. Only identifiers are kept, including those that a
 * newer catalogue no longer has.
 */
export class Inventory {
	/** `unsaved`: storage failed, so changes last until the page closes or storage recovers. */
	status = $state<'loading' | 'ready' | 'unsaved'>('loading');
	readonly #owned = new SvelteSet<string>();
	readonly #open: () => Promise<InventoryDatabase>;
	readonly #channel: Channel | undefined;
	#database: Promise<InventoryDatabase> | undefined;
	#queue = Promise.resolve();
	/** Changes that storage does not have yet. */
	#pending = noChanges();

	/** The channel tells other tabs that the saved paints have changed. */
	constructor(open: () => Promise<InventoryDatabase>, channel?: Channel) {
		this.#open = open;
		this.#channel = channel;
		if (channel) channel.onmessage = () => void this.load();
	}

	get owned(): ReadonlySet<string> {
		return this.#owned;
	}

	/** Also picks up changes made in other tabs, and saves those that failed before. */
	load(): Promise<void> {
		return this.#enqueue(() => this.#sync());
	}

	set(id: string, owned: boolean): Promise<void> {
		return this.#change([id], owned);
	}

	add(ids: readonly string[]): Promise<void> {
		return this.#change(ids, true);
	}

	replace(ids: readonly string[]): Promise<void> {
		return this.#change(ids, true, true);
	}

	#change(ids: readonly string[], owned: boolean, replace = false): Promise<void> {
		return this.#enqueue(async () => {
			if (owned && ids.length && this.#owned.size === 0) requestPersistence();
			if (replace) this.#pending = noChanges(true);
			for (const id of ids) this.#pending.owned.set(id, owned);
			await this.#sync();
		});
	}

	/** One change at a time, so that a refresh never overwrites a change in progress. */
	#enqueue(change: () => Promise<void>): Promise<void> {
		return (this.#queue = this.#queue.then(change));
	}

	async #sync() {
		const changes = this.#pending;
		const changed = changes.replace || changes.owned.size > 0;
		try {
			const saved = await this.#stored((database) =>
				changed ? write(database, changes) : read(database)
			);
			this.#pending = noChanges();
			this.status = 'ready';
			this.#show(saved);
			if (changed) this.#channel?.postMessage(null);
		} catch (error) {
			console.error(error);
			this.status = 'unsaved';
			this.#show(apply(this.#owned, changes));
		}
	}

	/** Browsers can drop a connection, so a failure is retried once with a new one. */
	async #stored<T>(action: (database: InventoryDatabase) => Promise<T>): Promise<T> {
		try {
			return await action(await (this.#database ??= this.#open()));
		} catch {
			const previous = this.#database;
			this.#database = undefined;
			void previous?.then(
				(database) => database.close(),
				() => undefined
			);
		}
		try {
			return await action(await (this.#database = this.#open()));
		} catch (error) {
			this.#database = undefined;
			throw error;
		}
	}

	#show(ids: ReadonlySet<string>) {
		for (const id of [...this.#owned]) if (!ids.has(id)) this.#owned.delete(id);
		for (const id of ids) this.#owned.add(id);
	}
}

/** Lowers the chance of the browser clearing the data by itself. A refusal changes nothing. */
function requestPersistence() {
	void navigator.storage?.persist?.().catch(() => undefined);
}

export const inventory = new Inventory(
	openInventoryDatabase,
	// An open channel would keep the build, which runs in Node, from finishing.
	typeof window === 'undefined' ? undefined : new BroadcastChannel('tintea')
);
