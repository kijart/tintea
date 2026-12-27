import { fromOklch, type Hex } from './convert';
import { HARMONIES, harmonyColours, type Harmony } from './harmony';
import { toOklchHue } from './wheel';

export interface Palette {
	harmony: Harmony;
	colours: Hex[];
}

const PALETTE_HARMONIES = HARMONIES.filter((harmony) => harmony !== 'monochromatic');

/** Deterministic generator (mulberry32) returning values in [0, 1). */
function seededRandom(seed: number): () => number {
	return () => {
		seed = (seed + 0x6d2b79f5) | 0;
		let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

export function randomPalette(random: () => number = Math.random): Palette {
	const base = fromOklch({
		l: 0.45 + random() * 0.3,
		c: 0.08 + random() * 0.1,
		h: toOklchHue(random() * 360)
	});
	const harmony = PALETTE_HARMONIES[Math.floor(random() * PALETTE_HARMONIES.length)];
	return { harmony, colours: harmonyColours(base, harmony) };
}

/** The same palette for the whole local calendar day. */
export function dailyPalette(date: Date): Palette {
	const seed = date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
	return randomPalette(seededRandom(seed));
}
