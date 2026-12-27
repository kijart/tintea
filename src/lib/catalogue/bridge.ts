import { converter, differenceCiede2000 } from 'culori';
import { toOklch, type Hex } from '../colour/convert';
import { lowestChroma } from '../colour/mix';
import type { IndexedPaint } from './expand';
import { isSuggestible, type PaintFilter } from './match';

const lab65 = converter('lab65');
const difference = differenceCiede2000();

/** Chroma that both halves must keep, relative to the less saturated end. */
const CLEAN = 0.6;
const IMPROVEMENT = 0.2;

/**
 * Paint to go through when mixing two colours directly turns muddy: the one nearest to the
 * direct path that keeps both halves clean. Choosing by chroma alone gives fluorescent paints.
 */
export function findBridge(
	a: Hex,
	b: Hex,
	paints: readonly IndexedPaint[],
	filter: PaintFilter = {}
): IndexedPaint | null {
	const ends = [toOklch(a), toOklch(b)];
	const chroma = {
		low: Math.min(...ends.map(({ c }) => c)),
		high: Math.max(...ends.map(({ c }) => c))
	};
	const lightness = {
		low: Math.min(...ends.map(({ l }) => l)),
		high: Math.max(...ends.map(({ l }) => l))
	};
	const required = Math.max(CLEAN * chroma.low, lowestChroma(a, b) + IMPROVEMENT * chroma.low);
	const [labA, labB] = [lab65(a)!, lab65(b)!];

	const candidates = paints
		.filter((paint) => {
			if (!isSuggestible(paint, filter)) return false;
			const { l, c } = toOklch(paint.hex);
			return (
				c >= required &&
				c <= chroma.high * 1.1 &&
				l >= lightness.low - 0.05 &&
				l <= lightness.high + 0.05
			);
		})
		.map((paint) => ({
			paint,
			detour: difference(labA, paint.lab) + difference(paint.lab, labB)
		}))
		.sort((x, y) => x.detour - y.detour);

	// Mixing is the slow part, so it stops at the first paint that works.
	const found = candidates.find(
		({ paint: { hex } }) => lowestChroma(a, hex) >= required && lowestChroma(hex, b) >= required
	);
	return found?.paint ?? null;
}
