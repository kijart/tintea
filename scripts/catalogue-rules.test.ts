import { describe, expect, it } from 'vitest';
import { paintId } from '../src/lib/catalogue/id';
import { classify, isSuspect, parseMarkdown } from './catalogue-rules';

describe('parseMarkdown', () => {
	it('reads tables with a code column', () => {
		const markdown = [
			'# Vallejo',
			'![Vallejo](../logos/Vallejo.png "Vallejo")',
			'',
			'|Name|Code|Set|R|G|B|Hex|',
			'|---|---|---|---|---|---|---|',
			'|3B Russian Green|71.281|Model Air|71|73|70|![#474946](https://placehold.co/15x15/474946/474946.png) `#474946`|',
			'|No Code|null|Model Air|0|0|0|![#000000](https://placehold.co/15x15/000000/000000.png) `#000000`|'
		].join('\n');
		expect(parseMarkdown(markdown)).toEqual({
			brand: 'Vallejo',
			rows: [
				{ name: '3B Russian Green', code: '71.281', set: 'Model Air', hex: '#474946' },
				{ name: 'No Code', code: '', set: 'Model Air', hex: '#000000' }
			]
		});
	});

	it('reads tables without a code column', () => {
		const markdown =
			'# Citadel Colour\n|Name|Set|R|G|B|Hex|\n|---|---|---|---|---|---|\n|Mephiston Red|Base|150|12|9|`#960C09`|';
		expect(parseMarkdown(markdown).rows).toEqual([
			{ name: 'Mephiston Red', code: '', set: 'Base', hex: '#960c09' }
		]);
	});

	it('names unnamed paints after their code', () => {
		const markdown = '# Mr Hobby\n|Name|Code|Set|Hex|\n|---|---|---|---|\n||UG1|Gundam|`#F1F7FA`|';
		expect(parseMarkdown(markdown).rows[0]).toMatchObject({ name: 'UG1', code: 'UG1' });
	});

	it('turns HTML in names into plain text', () => {
		const markdown =
			'# X\n|Name|Set|Hex|\n|---|---|---|\n|Rubber &amp; Tires|A|`#101010`|\n|IJN gray<br>(Kure)|A|`#101010`|';
		expect(parseMarkdown(markdown).rows.map(({ name }) => name)).toEqual([
			'Rubber & Tires',
			'IJN gray (Kure)'
		]);
	});

	it('rejects rows without a colour', () => {
		expect(() => parseMarkdown('# X\n|Name|Set|Hex|\n|---|---|---|\n|Broken|Base||')).toThrow(
			'Broken'
		);
	});
});

it.each([
	['Vallejo', 'Model Color', 'Medium Blue', 'opaque'],
	['Vallejo', 'Game Color', 'Gold Yellow', 'opaque'],
	['Vallejo', 'Model Color', 'Bronze Green', 'opaque'],
	['Vallejo', 'Model Air', 'Black (Metallic)', 'metallic'],
	['Vallejo', 'Metal Color', 'Burnt Iron', 'metallic'],
	['Vallejo', 'Metal Color', 'Gloss Metal Varnish', 'other'],
	['Vallejo', 'Xpress Color', 'Copper Brown', 'transparent'],
	['Vallejo', 'Arte Deco', 'Crackle Medium', 'other'],
	['Vallejo', 'Mecha Color', 'Dark Rust Wash', 'transparent'],
	['Vallejo', 'Model Color', 'White Glaze', 'transparent'],
	['Vallejo', 'Model Color', 'Transparent Red', 'transparent'],
	['Vallejo', 'Premium Airbrush Color', 'Candy Red', 'transparent'],
	['Vallejo', 'Arte Deco Colores Fluoresecents', 'Orange Pearl', 'metallic'],
	['Tamiya', 'Acrylics Mini Gloss', 'Clear', 'other'],
	['Tamiya', 'Acrylics Mini Gloss', 'Clear Red', 'transparent'],
	['Tamiya', 'Acrylics Mini Flat', 'Flat Clear', 'other'],
	['Mr Paint', 'Mr Paint', 'Super Clear Matt', 'other'],
	['Citadel Colour', 'Air', 'Angron Red Clear', 'transparent'],
	['Citadel Colour', 'Base', 'Balthasar Gold', 'metallic'],
	['Citadel Colour', 'Contrast', 'Volupus Pink', 'transparent'],
	['Citadel Colour', 'Layer', 'Pink Horror', 'opaque'],
	['Creature', 'Monument Pro Acryl Transparent', 'Red', 'transparent'],
	['Mr Hobby', 'Mr Clear Color GX', 'Deep Clear Red', 'transparent'],
	['Arteza', 'Acrylic Pearl Paints', 'Pearl Cactus Green', 'metallic'],
	['Folk Art', 'Multi-Surface Pearl Acrylics', 'Peridot', 'metallic'],
	['Kaleido', 'Metal Colors', 'Titanium Alloy', 'metallic'],
	['Golden', 'Fluid', 'Iridescent Bronze (Fine)', 'metallic'],
	['Golden', 'Heavy Body', 'Interference Blue (Fine)', 'metallic'],
	['Tamiya', 'Tamiya Spray', 'Pearl blue', 'metallic'],
	['Tru Color', 'Automobile & RC Colors', 'Dark Titanium Pearlcoat', 'metallic'],
	['Mig', 'Ionic Smart Colors', 'Pearl Grey', 'opaque'],
	['Vallejo', 'Model Air', 'IJA Chrome Yellow', 'opaque']
] as const)('%s %s %s is %s', (brand, set, name, kind) =>
	expect(classify({ brand, set, name })).toBe(kind)
);

it('builds stable identifiers', () => {
	expect(
		paintId({ brand: 'Vallejo', set: 'Model Air', code: '71.281', name: '3B Russian Green' })
	).toBe('vallejo/model-air/71-281/3b-russian-green');
	expect(paintId({ brand: 'TomColor', set: '', code: '', name: 'Primer Acrílico' })).toBe(
		'tomcolor///primer-acrilico'
	);
});

it.each([
	['Dark green 2', '#fcfefd', 'opaque', true],
	['Dark Sea Blue', '#d0d8e0', 'opaque', true],
	['Off White', '#303030', 'opaque', true],
	['Corax White', '#ffffff', 'opaque', false],
	['Dark Sea Blue', '#203040', 'opaque', false],
	['Smoke Wash', '#ffffff', 'transparent', false]
] as const)('%s %s (%s) suspect: %s', (name, hex, kind, suspect) =>
	expect(isSuspect({ name, hex, kind })).toBe(suspect)
);
