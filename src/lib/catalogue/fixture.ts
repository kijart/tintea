import { expandCatalogue } from './expand';
import type { CatalogueFile } from './types';

/** Small catalogue covering each kind of paint, for tests only. */
export const file: CatalogueFile = {
	version: 1,
	source: 'test',
	brands: [
		{
			name: 'Vallejo',
			sets: [
				{
					name: 'Model Color',
					paints: [
						['Flat Red', '70.957', 'c02020', 'o', 0],
						['Red', '70.926', 'b82828', 'o', 0],
						['Transparent Red', '70.934', 'e02020', 't', 0],
						['Copper', '70.999', 'e02020', 'm', 0],
						['Décor Red', '70.001', 'a01818', 'o', 0]
					]
				},
				{
					name: 'Model Air',
					paints: [
						['Flat Red', '71.957', 'e02020', 'o', 0],
						['Dark Green', '71.012', 'e02020', 'o', 1]
					]
				}
			]
		},
		{
			name: 'Citadel Colour',
			sets: [
				{
					name: 'Base',
					paints: [
						['Mephiston Red', '', 'd42424', 'o', 0],
						['Red', '', 'df2222', 'o', 0]
					]
				}
			]
		}
	]
};

export const paints = expandCatalogue(file);
