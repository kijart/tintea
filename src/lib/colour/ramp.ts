import { differenceCiede2000 } from 'culori';
import { fromOklch, isNeutral, toOklch, type Hex } from './convert';
import { toOklchHue, toPainterHue } from './wheel';

export type RampRole = 'deepShadow' | 'shadow' | 'base' | 'highlight' | 'brightHighlight';
export interface RampStep {
	role: RampRole;
	hex: Hex;
}

/** Painter's hues that shadows and highlights move towards. */
const RED = 0;
const YELLOW = 120;
const BLUE_VIOLET = 270;
const HUE_STEP = 10;
const LIGHTEST = 0.97;
/** Closer colours cannot be told apart. */
const VISIBLE = 2;

const difference = differenceCiede2000();

/** Shadows of oranges and yellows go through red: towards blue they would turn green. */
const shadowHue = (hue: number) => (hue >= 60 && hue < 150 ? RED : BLUE_VIOLET);

/** Moves a hue along the shorter way round, without passing the target. */
function shift(hue: number, target: number, degrees: number): number {
	const distance = ((target - hue + 540) % 360) - 180;
	return hue + Math.sign(distance) * Math.min(Math.abs(distance), degrees);
}

/** Negative levels are shadows and positive ones are highlights. */
function shade(base: Hex, level: number): Hex {
	const { l, c, h } = toOklch(base);
	const steps = Math.abs(level);
	const lightness = level < 0 ? l * (1 - 0.2 * steps) : l + Math.max(0, LIGHTEST - l) * 0.3 * steps;
	if (isNeutral(base)) return fromOklch({ l: lightness, c, h });

	const hue = toPainterHue(h);
	const target = level < 0 ? shadowHue(hue) : YELLOW;
	return fromOklch({
		l: lightness,
		c: c * (1 - (level < 0 ? 0.08 : 0.15) * steps),
		h: toOklchHue(shift(hue, target, HUE_STEP * steps))
	});
}

/** Steps going outwards from the base, without those that look the same as the last one kept. */
function visibleSteps(base: Hex, steps: RampStep[]): RampStep[] {
	let last = base;
	return steps.filter(({ hex }) => {
		if (difference(hex, last) < VISIBLE) return false;
		last = hex;
		return true;
	});
}

/** Darkest first. Steps that cannot be told apart are left out. */
export function shadeRamp(base: Hex): RampStep[] {
	const shadows = visibleSteps(base, [
		{ role: 'shadow', hex: shade(base, -1) },
		{ role: 'deepShadow', hex: shade(base, -2) }
	]);
	const highlights = visibleSteps(base, [
		{ role: 'highlight', hex: shade(base, 1) },
		{ role: 'brightHighlight', hex: shade(base, 2) }
	]);
	return [...shadows.reverse(), { role: 'base', hex: base }, ...highlights];
}
