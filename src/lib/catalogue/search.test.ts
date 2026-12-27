import { expect, it } from 'vitest';
import { paints } from './fixture';
import { searchPaints } from './search';

const names = (query: string, limit?: number) =>
	searchPaints(query, paints, limit).map(({ brand, name }) => `${brand} ${name}`);

it('ignores case and accents', () => {
	expect(names('decor RED')).toEqual(['Vallejo Décor Red']);
	expect(names('Décor')).toEqual(['Vallejo Décor Red']);
});

it('matches the code', () => expect(names('71.957')).toEqual(['Vallejo Flat Red']));

it('requires every word, across brand, set and name', () => {
	expect(names('citadel red')).toEqual(['Citadel Colour Mephiston Red', 'Citadel Colour Red']);
	expect(names('citadel copper')).toEqual([]);
});

it('orders exact names, then prefixes, then the rest', () => {
	expect(names('red').slice(0, 2)).toEqual(['Citadel Colour Red', 'Vallejo Red']);
	expect(names('flat')[0]).toBe('Vallejo Flat Red');
});

it('includes paints that are never suggested', () =>
	expect(names('copper')).toEqual(['Vallejo Copper']));

it('returns nothing for a blank query and respects the limit', () => {
	expect(names('  ')).toEqual([]);
	expect(names('red', 2)).toHaveLength(2);
});
