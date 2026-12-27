import type { Hex } from './colour/convert';
import type { Harmony } from './colour/harmony';
import { STEPS } from './colour/mix';

/** Path, for `resolve()`, that shows a colour in the Combine tool. */
export function combinePath(hex: Hex, harmony: Harmony = 'complementary') {
	return `combine/?c=${hex.slice(1)}&h=${harmony}` as const;
}

/** Path, for `resolve()`, that shows the shadows and highlights of a colour. */
export function shadePath(hex: Hex) {
	return `shade/?c=${hex.slice(1)}` as const;
}

export interface TransitionQuery {
	a: Hex | null;
	b?: Hex | null;
	steps?: number;
	/** Colour to go through. */
	via?: Hex | null;
}

/** Path, for `resolve()`, of a transition that may still lack one of its ends. */
export function transitionPath({ a, b, steps = STEPS.default, via }: TransitionQuery) {
	const query = [
		a && `a=${a.slice(1)}`,
		b && `b=${b.slice(1)}`,
		steps !== STEPS.default && `n=${steps}`,
		via && `via=${via.slice(1)}`
	];
	return `transition/?${query.filter(Boolean).join('&')}` as const;
}
