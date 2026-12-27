import { openDB, type DBSchema, type IDBPDatabase } from 'idb';

interface OwnedPaint {
	id: string;
	/** ISO 8601. */
	addedAt: string;
}

interface Schema extends DBSchema {
	owned: { key: string; value: OwnedPaint };
}

export type InventoryDatabase = IDBPDatabase<Schema>;

export function openInventoryDatabase(): Promise<InventoryDatabase> {
	return openDB<Schema>('tintea', 1, {
		upgrade: (database) => void database.createObjectStore('owned', { keyPath: 'id' }),
		// Lets a newer version of the app, open in another tab, upgrade the database.
		blocking: (_current, _blocked, event) => (event.target as IDBDatabase).close()
	});
}
