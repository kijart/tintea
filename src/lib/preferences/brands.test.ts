import { expect, it } from 'vitest';
import { BrandFilter } from './brands.svelte';

const storageWith = (value: string | null) => {
	const saved: string[] = [];
	return {
		saved,
		getItem: () => value,
		setItem: (_key: string, text: string) => void saved.push(text)
	};
};

it('restores the saved selection and saves changes', () => {
	const storage = storageWith('["Vallejo"]');
	const filter = new BrandFilter(() => storage);
	expect([...filter.selected]).toEqual(['Vallejo']);
	filter.toggle('Citadel Colour');
	filter.toggle('Vallejo');
	expect([...filter.selected]).toEqual(['Citadel Colour']);
	expect(storage.saved.at(-1)).toBe('["Citadel Colour"]');
	filter.clear();
	expect(filter.selected.size).toBe(0);
});

it.each(['{bad json', '{"a":1}', '"Vallejo"', '[1,null]', null])('ignores %s', (value) =>
	expect(new BrandFilter(() => storageWith(value)).selected.size).toBe(0)
);

it('works when storage is blocked', () => {
	const filter = new BrandFilter(() => {
		throw new Error('SecurityError');
	});
	filter.toggle('Vallejo');
	expect([...filter.selected]).toEqual(['Vallejo']);
});
