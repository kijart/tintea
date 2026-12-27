import type { Hex } from '../colour/convert';

export type PaintKind = 'opaque' | 'transparent' | 'metallic';

export interface Paint {
	id: string;
	brand: string;
	set: string;
	code: string;
	name: string;
	hex: Hex;
	kind: PaintKind;
	/** The source colour looks wrong, so the paint is searchable but never suggested. */
	suspect: boolean;
}

/** Name, code, hex without `#`, kind initial, 1 when suspect. */
export type PaintTuple = [string, string, string, 'o' | 't' | 'm', 0 | 1];

export interface CatalogueFile {
	version: 1;
	source: string;
	brands: { name: string; sets: { name: string; paints: PaintTuple[] }[] }[];
}
