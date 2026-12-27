import { fromOklch, toOklch, type Hex } from './convert';

/** Grey as light as the colour, to compare values without the distraction of hue. */
export function toGrey(hex: Hex): Hex {
	return fromOklch({ l: toOklch(hex).l, c: 0, h: 0 });
}
