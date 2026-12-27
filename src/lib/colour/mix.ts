import { Color, mix } from 'spectral.js';
import { parseHex, toOklch, type Hex } from './convert';

export const STEPS = { min: 3, max: 9, default: 5 };

/** Below this chroma a colour is close to grey, and its mixes cannot lose much. */
const NEAR_NEUTRAL = 0.04;
const MUDDY = 0.45;

export interface MixStep {
	hex: Hex;
	/** Approximate share of the second colour, from 0 to 1. */
	share: number;
}

/** Mixes like paint rather than light: `share` is the part of `b`. */
function mixPaint(a: Hex, b: Hex, share: number): Hex {
	return parseHex(mix([new Color(a), 1 - share], [new Color(b), share]).toString())!;
}

/** From `a` to `b`, both included and unchanged. */
export function transition(a: Hex, b: Hex, steps: number): MixStep[] {
	return Array.from({ length: steps }, (_, i) => {
		const share = i / (steps - 1);
		return { hex: share === 0 ? a : share === 1 ? b : mixPaint(a, b, share), share };
	});
}

/** Lowest chroma along the mix. */
export function lowestChroma(a: Hex, b: Hex): number {
	return Math.min(...[1, 2, 3, 4, 5, 6, 7].map((i) => toOklch(mixPaint(a, b, i / 8)).c));
}

/** Lowest chroma along the mix, relative to the less saturated end. */
export function cleanness(a: Hex, b: Hex): number {
	return lowestChroma(a, b) / Math.min(toOklch(a).c, toOklch(b).c);
}

export function isMuddy(a: Hex, b: Hex): boolean {
	if (Math.min(toOklch(a).c, toOklch(b).c) < NEAR_NEUTRAL) return false;
	return cleanness(a, b) < MUDDY;
}
