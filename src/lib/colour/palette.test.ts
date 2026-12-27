import { expect, it } from 'vitest';
import { toOklch } from './convert';
import { harmonyColours } from './harmony';
import { dailyPalette, randomPalette } from './palette';

it('is stable within a local day and changes the next', () => {
	const palette = dailyPalette(new Date(2026, 11, 27, 0, 1));
	expect(dailyPalette(new Date(2026, 11, 27, 23, 59))).toEqual(palette);
	expect(dailyPalette(new Date(2026, 11, 28))).not.toEqual(palette);
});

it('builds palettes from a moderate base colour', () => {
	for (let i = 0; i < 200; i++) {
		const { harmony, colours } = randomPalette();
		expect(harmony).not.toBe('monochromatic');
		expect(colours).toEqual(harmonyColours(colours[0], harmony));
		const { l, c } = toOklch(colours[0]);
		expect(l).toBeGreaterThan(0.44);
		expect(l).toBeLessThan(0.76);
		expect(c).toBeGreaterThan(0.06);
	}
});
