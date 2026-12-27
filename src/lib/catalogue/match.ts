import { converter, differenceCiede2000 } from 'culori';
import type { Hex } from '../colour/convert';
import type { IndexedPaint } from './expand';

export type Closeness = 'veryClose' | 'close' | 'approximate';

export interface Match {
	paint: IndexedPaint;
	distance: number;
	closeness: Closeness;
}

/** Largest CIEDE2000 distance for each label. Anything further is not worth suggesting. */
const LIMITS: [Closeness, number][] = [
	['veryClose', 2],
	['close', 5],
	['approximate', 10]
];

const lab65 = converter('lab65');
const difference = differenceCiede2000();

export interface PaintFilter {
	/** Missing or empty means every brand. */
	brands?: ReadonlySet<string>;
	/** Only these paints are considered. Empty means none, unlike `brands`. */
	ids?: ReadonlySet<string>;
}

interface MatchOptions extends PaintFilter {
	limit?: number;
	excludeBrand?: string;
	/** Loosest match worth showing. */
	within?: Closeness;
	/** Chosen over an identical paint from another range. */
	prefer?: ReadonlySet<string>;
}

export function isSuggestible(paint: IndexedPaint, { brands, ids }: PaintFilter): boolean {
	if (paint.kind !== 'opaque' || paint.suspect) return false;
	if (brands?.size && !brands.has(paint.brand)) return false;
	return !ids || ids.has(paint.id);
}

/** Closest opaque paints, best first. */
export function closestPaints(
	hex: Hex,
	paints: readonly IndexedPaint[],
	{ limit = 3, excludeBrand, within = 'approximate', prefer, ...filter }: MatchOptions = {}
): Match[] {
	const target = lab65(hex)!;
	const limits = LIMITS.slice(0, LIMITS.findIndex(([label]) => label === within) + 1);
	const best = new Map<string, Match>();

	for (const paint of paints) {
		if (paint.brand === excludeBrand || !isSuggestible(paint, filter)) continue;

		const distance = difference(target, paint.lab);
		const closeness = limits.find(([, max]) => distance <= max)?.[0];
		if (!closeness) continue;

		// The same paint is often sold in several ranges.
		const key = `${paint.brand}/${paint.name}`;
		const current = best.get(key);
		if (
			!current ||
			distance < current.distance ||
			(distance === current.distance && prefer?.has(paint.id))
		) {
			best.set(key, { paint, distance, closeness });
		}
	}
	return [...best.values()].sort((a, b) => a.distance - b.distance).slice(0, limit);
}
