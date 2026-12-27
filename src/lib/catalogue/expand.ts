import { converter, type Lab65 } from 'culori';
import type { Hex } from '../colour/convert';
import { fold } from '../text';
import { paintId } from './id';
import type { CatalogueFile, Paint, PaintKind } from './types';

/** Paint with the values that matching and search need, computed once. */
export interface IndexedPaint extends Paint {
	lab: Lab65;
	searchText: string;
}

const KINDS: Record<string, PaintKind> = { o: 'opaque', t: 'transparent', m: 'metallic' };
const lab65 = converter('lab65');

export function expandCatalogue(file: CatalogueFile): IndexedPaint[] {
	return file.brands.flatMap(({ name: brand, sets }) =>
		sets.flatMap(({ name: set, paints }) =>
			paints.map(([name, code, digits, kind, suspect]) => {
				const hex: Hex = `#${digits}`;
				return {
					id: paintId({ brand, set, code, name }),
					brand,
					set,
					code,
					name,
					hex,
					kind: KINDS[kind],
					suspect: suspect === 1,
					lab: lab65(hex) as Lab65,
					searchText: fold(`${brand} ${set} ${code} ${name}`)
				};
			})
		)
	);
}
