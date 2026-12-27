import { fromOklch, toOklch, type Hex } from './convert';

/**
 * Painter's wheel (red-yellow-blue) hue against OKLCH hue. Pairs 180 degrees apart are the
 * complements used in painting: red and green, orange and blue, yellow and violet.
 */
const ANCHORS = [
	[0, 29],
	[60, 58],
	[120, 105],
	[180, 145],
	[240, 262],
	[300, 305],
	[360, 389]
] as const;

const normalise = (hue: number) => ((hue % 360) + 360) % 360;

function interpolate(value: number, from: 0 | 1, to: 0 | 1): number {
	const end = Math.max(
		1,
		ANCHORS.findIndex((anchor) => value <= anchor[from])
	);
	const [a, b] = [ANCHORS[end - 1], ANCHORS[end]];
	return a[to] + ((value - a[from]) / (b[from] - a[from])) * (b[to] - a[to]);
}

export function toPainterHue(oklchHue: number): number {
	const hue = normalise(oklchHue);
	return normalise(interpolate(hue < ANCHORS[0][1] ? hue + 360 : hue, 1, 0));
}

export function toOklchHue(painterHue: number): number {
	return normalise(interpolate(normalise(painterHue), 0, 1));
}

/** Rotates the hue on the painter's wheel, keeping lightness and chroma where sRGB allows. */
export function rotateHue(hex: Hex, degrees: number): Hex {
	const colour = toOklch(hex);
	return fromOklch({ ...colour, h: toOklchHue(toPainterHue(colour.h) + degrees) });
}
