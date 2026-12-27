import { expect, it } from 'vitest';
import { OnlyMine } from './only-mine.svelte';

it('is off by default, and remembers the choice', () => {
	const values = new Map<string, string>();
	const storage = {
		getItem: (key: string) => values.get(key) ?? null,
		setItem: (key: string, value: string) => void values.set(key, value)
	};
	const preference = new OnlyMine(() => storage);
	expect(preference.on).toBe(false);
	preference.toggle();
	expect(new OnlyMine(() => storage).on).toBe(true);
	preference.toggle();
	expect(new OnlyMine(() => storage).on).toBe(false);
});

it('works when storage is blocked', () => {
	const preference = new OnlyMine(() => {
		throw new Error('SecurityError');
	});
	preference.toggle();
	expect(preference.on).toBe(true);
});
