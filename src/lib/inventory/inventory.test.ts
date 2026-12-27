import { IDBFactory } from 'fake-indexeddb';
import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { openInventoryDatabase, type InventoryDatabase } from './database';
import { Inventory } from './inventory.svelte';

const loaded = async (open = openInventoryDatabase) => {
	const inventory = new Inventory(open);
	await inventory.load();
	return inventory;
};
const ids = ({ owned }: Inventory) => [...owned].sort();

beforeEach(() => {
	globalThis.indexedDB = new IDBFactory();
});

it('starts empty, then restores what was toggled', async () => {
	const inventory = new Inventory(openInventoryDatabase);
	expect(inventory.status).toBe('loading');
	await inventory.load();
	expect(inventory.status).toBe('ready');
	await inventory.set('a', true);
	await inventory.set('b', true);
	await inventory.set('a', false);
	expect(ids(inventory)).toEqual(['b']);
	expect(ids(await loaded())).toEqual(['b']);
});

it('keeps the changes of two open tabs', async () => {
	const [first, second] = [await loaded(), await loaded()];
	await first.set('a', true);
	await second.set('b', true);
	expect(ids(await loaded())).toEqual(['a', 'b']);
	await first.load();
	expect(ids(first)).toEqual(['a', 'b']);
});

it('applies quick changes in order', async () => {
	const inventory = await loaded();
	await Promise.all([inventory.set('a', true), inventory.load(), inventory.set('a', false)]);
	expect(ids(inventory)).toEqual([]);
	expect(ids(await loaded())).toEqual([]);
});

it('adds without duplicates and replaces everything', async () => {
	const inventory = await loaded();
	await inventory.add(['a', 'b', 'a']);
	await inventory.add(['b', 'c']);
	expect(ids(inventory)).toEqual(['a', 'b', 'c']);
	await inventory.replace(['d']);
	expect(ids(await loaded())).toEqual(['d']);
});

it('asks for persistent storage only with the first paint', async () => {
	const persist = vi.fn().mockRejectedValue(new Error('refused'));
	vi.stubGlobal('navigator', { storage: { persist } });
	const inventory = await loaded();
	expect(persist).not.toHaveBeenCalled();
	await inventory.set('a', true);
	await inventory.set('b', true);
	expect(persist).toHaveBeenCalledOnce();
	vi.unstubAllGlobals();
});

it('tells other tabs about changes', async () => {
	const tabs: { onmessage: (() => void) | null; postMessage: () => void }[] = [];
	const channel = () => {
		const tab = {
			onmessage: null as (() => void) | null,
			postMessage: () =>
				tabs.filter((other) => other !== tab).forEach((other) => other.onmessage?.())
		};
		tabs.push(tab);
		return tab;
	};
	const first = new Inventory(openInventoryDatabase, channel());
	const second = new Inventory(openInventoryDatabase, channel());
	await first.load();
	await second.load();
	await first.add(['a', 'b']);
	await vi.waitFor(() => expect(ids(second)).toEqual(['a', 'b']));
	await second.replace(['c']);
	await vi.waitFor(() => expect(ids(first)).toEqual(['c']));
});

describe('when storage fails', () => {
	it('reconnects if the connection was dropped', async () => {
		let database: InventoryDatabase | undefined;
		const inventory = await loaded(async () => (database = await openInventoryDatabase()));
		database!.close();
		await inventory.set('a', true);
		expect(inventory.status).toBe('ready');
		database!.close();
		await inventory.load();
		expect(inventory.status).toBe('ready');
		expect(ids(await loaded())).toEqual(['a']);
	});

	it('saves the changes of the session once storage works again', async () => {
		await (await loaded()).add(['a', 'b']);
		let works = true;
		let database: InventoryDatabase | undefined;
		const inventory = await loaded(async () => {
			if (!works) throw new Error('unavailable');
			return (database = await openInventoryDatabase());
		});
		works = false;
		database!.close();
		await inventory.set('c', true);
		await inventory.set('a', false);
		expect(inventory.status).toBe('unsaved');
		expect(ids(inventory)).toEqual(['b', 'c']);
		works = true;
		await inventory.load();
		expect(inventory.status).toBe('ready');
		expect(ids(await loaded())).toEqual(['b', 'c']);
	});

	it('works for the session if it cannot be opened', async () => {
		const inventory = await loaded(() => Promise.reject(new Error('blocked')));
		expect(inventory.status).toBe('unsaved');
		await inventory.set('a', true);
		await inventory.load();
		expect(ids(inventory)).toEqual(['a']);
	});

	it('keeps the saved paints if replacing them fails halfway', async () => {
		const inventory = await loaded();
		await inventory.add(['a', 'b']);
		// Not a valid key, so the write fails after the store has been cleared.
		await inventory.replace(['c', {} as string]);
		expect(inventory.status).toBe('unsaved');
		expect(ids(await loaded())).toEqual(['a', 'b']);
	});
});
