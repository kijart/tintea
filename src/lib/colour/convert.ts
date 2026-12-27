import { converter, formatHex, toGamut, type Oklch } from 'culori';

/** Lowercase `#rrggbb`. */
export type Hex = `#${string}`;

const oklch = converter('oklch');
const intoSrgb = toGamut('rgb', 'oklch');

/** Accepts 3 or 6 hexadecimal digits, with or without `#`. */
export function parseHex(input: string): Hex | null {
	const digits = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(input.trim())?.[1].toLowerCase();
	if (!digits) return null;
	return `#${digits.length === 3 ? digits.replace(/./g, '$&$&') : digits}`;
}

export function toOklch(hex: Hex): { l: number; c: number; h: number } {
	const { l, c, h } = oklch(hex) as Oklch;
	return { l, c, h: h ?? 0 };
}

export function fromOklch(colour: { l: number; c: number; h: number }): Hex {
	return formatHex(intoSrgb({ mode: 'oklch', ...colour })) as Hex;
}

/** Neutral colours have no meaningful hue to build harmonies from. */
export function isNeutral(hex: Hex): boolean {
	return toOklch(hex).c < 0.02;
}
