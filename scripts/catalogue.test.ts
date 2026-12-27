import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { CatalogueFile } from '../src/lib/catalogue/types';

const { brands } = JSON.parse(
	readFileSync(new URL('../static/catalogue.json', import.meta.url), 'utf8')
) as CatalogueFile;

const paintsOf = (brand: string) =>
	brands.find(({ name }) => name === brand)?.sets.flatMap(({ paints }) => paints) ?? [];

it('includes paint brands and leaves colour references out', () => {
	expect(brands).toHaveLength(34);
	expect(brands.map(({ name }) => name)).not.toContain('Pantone');
});

it('applies the reviewed corrections', () => {
	const leadbelcher = paintsOf('Citadel Colour').filter(([name]) => name === 'Leadbelcher');
	expect(leadbelcher.map(([, , , kind]) => kind)).toEqual(['m', 'm', 'm']);
});

it.each(['Vallejo', 'Citadel Colour'])('%s has been reviewed', (brand) => {
	const paints = paintsOf(brand);
	expect(paints.length).toBeGreaterThan(400);
	expect(paints.filter(([, , , , suspect]) => suspect)).toEqual([]);
});
