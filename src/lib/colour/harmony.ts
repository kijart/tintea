import { fromOklch, toOklch, type Hex } from './convert';
import { rotateHue } from './wheel';

export const HARMONIES = [
	'complementary',
	'split',
	'analogous',
	'triad',
	'tetrad',
	'monochromatic'
] as const;
export type Harmony = (typeof HARMONIES)[number];

const ROTATIONS: Record<Exclude<Harmony, 'monochromatic'>, number[]> = {
	complementary: [180],
	split: [150, 210],
	analogous: [-30, 30],
	triad: [120, 240],
	tetrad: [90, 180, 270]
};

const LIGHTNESS_STEP = 0.12;
const LIGHTNESS_RANGE = { min: 0.1, max: 0.97 };

/** Four variations of the base, as close to its lightness as the range allows. */
function monochromatic(base: Hex): Hex[] {
	const colour = toOklch(base);
	return Array.from({ length: 8 }, (_, i) => i + 1)
		.flatMap((step) => [colour.l - step * LIGHTNESS_STEP, colour.l + step * LIGHTNESS_STEP])
		.filter((l) => l >= LIGHTNESS_RANGE.min && l <= LIGHTNESS_RANGE.max)
		.slice(0, 4)
		.map((l) => fromOklch({ ...colour, l }));
}

/** Colours of a harmony, starting with the base. */
export function harmonyColours(base: Hex, harmony: Harmony): Hex[] {
	const others =
		harmony === 'monochromatic'
			? monochromatic(base)
			: ROTATIONS[harmony].map((degrees) => rotateHue(base, degrees));
	return [base, ...others];
}
