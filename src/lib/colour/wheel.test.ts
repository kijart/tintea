import { expect, it } from 'vitest';
import { toOklch } from './convert';
import { rotateHue, toOklchHue, toPainterHue } from './wheel';

/** Shortest distance between two hues, in degrees. */
const hueDistance = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);

it.each([
	['#e02020', 145],
	['#2f6fde', 58],
	['#f2d000', 305],
	['#2e9e4b', 29]
] as const)("%s opposes hue %d on the painter's wheel", (hex, hue) => {
	expect(hueDistance(toOklch(rotateHue(hex, 180)).h, hue)).toBeLessThan(12);
});

it('round-trips every hue', () => {
	for (let hue = 0; hue < 360; hue += 5) {
		expect(hueDistance(toOklchHue(toPainterHue(hue)), hue)).toBeLessThan(0.001);
	}
});

it('leaves neutrals unchanged', () => expect(rotateHue('#808080', 180)).toBe('#808080'));
