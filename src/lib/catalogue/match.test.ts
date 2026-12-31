import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { expandCatalogue } from './expand';
import { paints } from './fixture';
import { closestPaints } from './match';
import type { CatalogueFile } from './types';

const names = (matches: ReturnType<typeof closestPaints>) =>
	matches.map(({ paint }) => `${paint.brand} ${paint.name}`);

it('expands the file into identified paints', () => {
	expect(paints).toHaveLength(9);
	expect(paints[0]).toMatchObject({
		id: 'vallejo/model-color/70-957/flat-red',
		brand: 'Vallejo',
		set: 'Model Color',
		hex: '#c02020',
		kind: 'opaque',
		suspect: false
	});
});

describe('closestPaints', () => {
	it('ranks by distance and labels it', () => {
		const matches = closestPaints('#e02020', paints);
		expect(matches).toHaveLength(3);
		expect(matches[0]).toMatchObject({ distance: 0, closeness: 'veryClose' });
		expect(matches[0].paint.set).toBe('Model Air');
		const distances = matches.map(({ distance }) => distance);
		expect(distances).toEqual([...distances].sort((a, b) => a - b));
	});

	it('never suggests transparent, metallic or suspect paints', () => {
		const matches = closestPaints('#e02020', paints, { limit: 20 });
		expect(names(matches)).not.toContain('Vallejo Transparent Red');
		expect(names(matches)).not.toContain('Vallejo Copper');
		expect(names(matches)).not.toContain('Vallejo Dark Green');
	});

	it('lists the same brand and name once', () => {
		const matches = names(closestPaints('#e02020', paints, { limit: 20 }));
		expect(new Set(matches).size).toBe(matches.length);
		expect(matches).toContain('Vallejo Red');
		expect(matches).toContain('Citadel Colour Red');
	});

	it('returns nothing when no paint is reasonably close', () =>
		expect(closestPaints('#2f6fde', paints)).toEqual([]));

	it('filters by brand and treats an empty selection as all', () => {
		const citadel = closestPaints('#e02020', paints, { brands: new Set(['Citadel Colour']) });
		expect(names(citadel)).toEqual(['Citadel Colour Red', 'Citadel Colour Mephiston Red']);
		expect(closestPaints('#e02020', paints, { brands: new Set() })).toEqual(
			closestPaints('#e02020', paints)
		);
	});

	it('limits results to the given paints, and to none when there are none', () => {
		const ids = new Set(
			paints.filter(({ set, name }) => set !== 'Model Air' && name === 'Red').map(({ id }) => id)
		);
		const all = names(closestPaints('#e02020', paints, { ids, limit: 20 }));
		expect(all.sort()).toEqual(['Citadel Colour Red', 'Vallejo Red']);
		expect(names(closestPaints('#e02020', paints, { ids, excludeBrand: 'Vallejo' }))).toEqual([
			'Citadel Colour Red'
		]);
		expect(closestPaints('#e02020', paints, { ids: new Set() })).toEqual([]);
	});

	it('prefers the owned copy of a paint sold in several ranges', () => {
		const twin = { ...paints[0], id: 'vallejo/game-color/72-957/flat-red', set: 'Game Color' };
		const options = { limit: 20, prefer: new Set([twin.id]) };
		const ids = (matches: ReturnType<typeof closestPaints>) => matches.map(({ paint }) => paint.id);
		for (const list of [
			[paints[0], twin],
			[twin, paints[0]]
		]) {
			expect(ids(closestPaints(paints[0].hex, list, options))).toEqual([twin.id]);
		}
	});

	it('can leave out loose matches', () => {
		const all = closestPaints('#e02020', paints, { limit: 20 });
		const close = closestPaints('#e02020', paints, { limit: 20, within: 'close' });
		expect(all.some(({ closeness }) => closeness === 'approximate')).toBe(true);
		expect(close).toEqual(all.filter(({ closeness }) => closeness !== 'approximate'));
		expect(close.length).toBeGreaterThan(0);
	});

	it('leaves out a brand', () => {
		const matches = closestPaints('#e02020', paints, { excludeBrand: 'Vallejo', limit: 20 });
		expect(new Set(matches.map(({ paint }) => paint.brand))).toEqual(new Set(['Citadel Colour']));
	});

	it('matches five colours against the real catalogue in under a second', () => {
		const url = new URL('../../../static/catalogue.json', import.meta.url);
		const real = expandCatalogue(JSON.parse(readFileSync(url, 'utf8')) as CatalogueFile);
		closestPaints('#808080', real);
		const start = performance.now();
		for (const hex of ['#e02020', '#009800', '#2f6fde', '#f2d000', '#7a3e8e'] as const) {
			expect(closestPaints(hex, real).length).toBeGreaterThan(0);
		}
		// Loose on purpose: CI runners are several times slower than a laptop.
		expect(performance.now() - start).toBeLessThan(1000);
	});
});
