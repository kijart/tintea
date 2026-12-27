import { IDBFactory } from 'fake-indexeddb';
import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { openInventoryDatabase } from './database';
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
	await inventory.toggle('a');
	await inventory.toggle('b');
	await inventory.toggle('a');
	expect(ids(inventory)).toEqual(['b']);
	expect(ids(await loaded())).toEqual(['b']);
});

it('keeps the changes of two open tabs', async () => {
	const [first, second] = [await loaded(), await loaded()];
	await first.toggle('a');
	await second.toggle('b');
	expect(ids(await loaded())).toEqual(['a', 'b']);
	await first.load();
	expect(ids(first)).toEqual(['a', 'b']);
});

it('applies quick changes in order', async () => {
	const inventory = await loaded();
	await Promise.all([inventory.toggle('a'), inventory.load(), inventory.toggle('a')]);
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
	await inventory.toggle('a');
	await inventory.toggle('b');
	expect(persist).toHaveBeenCalledOnce();
	vi.unstubAllGlobals();
});

describe('when storage fails', () => {
	it('works for the session if it cannot be opened', async () => {
		const inventory = await loaded(() => Promise.reject(new Error('blocked')));
		expect(inventory.status).toBe('unsaved');
		await inventory.toggle('a');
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
