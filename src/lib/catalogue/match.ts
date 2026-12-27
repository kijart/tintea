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

interface MatchOptions {
	limit?: number;
	/** Missing or empty means every brand. */
	brands?: ReadonlySet<string>;
	excludeBrand?: string;
	/** Only these paints are considered. Empty means none, unlike `brands`. */
	ids?: ReadonlySet<string>;
	/** Chosen over an identical paint from another range. */
	prefer?: ReadonlySet<string>;
}

/** Closest opaque paints, best first. */
export function closestPaints(
	hex: Hex,
	paints: readonly IndexedPaint[],
	{ limit = 3, brands, excludeBrand, ids, prefer }: MatchOptions = {}
): Match[] {
	const target = lab65(hex)!;
	const best = new Map<string, Match>();

	for (const paint of paints) {
		if (paint.kind !== 'opaque' || paint.suspect) continue;
		if (paint.brand === excludeBrand) continue;
		if (brands?.size && !brands.has(paint.brand)) continue;
		if (ids && !ids.has(paint.id)) continue;

		const distance = difference(target, paint.lab);
		const closeness = LIMITS.find(([, max]) => distance <= max)?.[0];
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
