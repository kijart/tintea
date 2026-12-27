import type { InventoryDatabase } from './database';

export interface Changes {
	/** Starts from an empty list instead of the saved one. */
	replace: boolean;
	owned: Map<string, boolean>;
}

export const noChanges = (replace = false): Changes => ({ replace, owned: new Map() });

export async function read(database: InventoryDatabase): Promise<ReadonlySet<string>> {
	return new Set(await database.getAllKeys('owned'));
}

/** The list after the changes, for when they cannot be saved. */
export function apply(current: Iterable<string>, { replace, owned }: Changes): ReadonlySet<string> {
	const result = new Set(replace ? [] : current);
	for (const [id, isOwned] of owned) {
		if (isOwned) result.add(id);
		else result.delete(id);
	}
	return result;
}

/** Saves everything or nothing, and returns the resulting identifiers. */
export async function write(
	database: InventoryDatabase,
	{ replace, owned }: Changes
): Promise<ReadonlySet<string>> {
	const transaction = database.transaction('owned', 'readwrite');
	// Rejects when aborted below, where the original error is the useful one.
	transaction.done.catch(() => undefined);
	try {
		if (replace) await transaction.store.clear();
		const saved = new Set(await transaction.store.getAllKeys());
		const addedAt = new Date().toISOString();
		for (const [id, isOwned] of owned) {
			if (!isOwned) await transaction.store.delete(id);
			else if (!saved.has(id)) await transaction.store.put({ id, addedAt });
		}
		const result = new Set(await transaction.store.getAllKeys());
		await transaction.done;
		return result;
	} catch (error) {
		try {
			transaction.abort();
		} catch {
			// Already finished.
		}
		throw error;
	}
}
