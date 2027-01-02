import { describe, expect, it } from 'vitest';
import { toOklch, type Hex } from './convert';
import { cleanness, isMuddy, transition } from './mix';

const hexes = (a: Hex, b: Hex, steps: number) => transition(a, b, steps).map(({ hex }) => hex);

describe('transition', () => {
	it('mixes yellow and blue into green', () => {
		const { h, c } = toOklch(hexes('#f2b632', '#2f6fde', 5)[2]);
		expect(h).toBeGreaterThan(120);
		expect(h).toBeLessThan(160);
		expect(c).toBeGreaterThan(0.08);
	});

	it('keeps both ends and reports the share of the second colour', () => {
		const steps = transition('#c0282d', '#1f4fbf', 5);
		expect(steps[0]).toEqual({ hex: '#c0282d', share: 0 });
		expect(steps[4]).toEqual({ hex: '#1f4fbf', share: 1 });
		expect(steps.map(({ share }) => share)).toEqual([0, 0.25, 0.5, 0.75, 1]);
	});

	it('changes nothing between equal colours', () =>
		expect(new Set(hexes('#c0282d', '#c0282d', 9))).toEqual(new Set(['#c0282d'])));

	it('stays neutral from black to white, getting lighter', () => {
		const colours = hexes('#000000', '#ffffff', 5).map(toOklch);
		for (const { c } of colours) expect(c).toBeLessThan(0.01);
		const lightness = colours.map(({ l }) => l);
		expect(lightness).toEqual([...lightness].sort((a, b) => a - b));
	});
});

describe('isMuddy', () => {
	it.each<[string, Hex, Hex, boolean]>([
		['red to green', '#c0282d', '#2e8b57', true],
		['red to blue', '#c0282d', '#1f4fbf', true],
		['orange to blue', '#e8762c', '#1f5fbf', true],
		['yellow to blue', '#f2b632', '#2f6fde', false],
		['red to yellow', '#c0282d', '#f2c832', false],
		['blue to white', '#1f4fbf', '#ffffff', false],
		['black to white', '#000000', '#ffffff', false],
		['equal colours', '#c0282d', '#c0282d', false],
		['warm grey to cool grey', '#8f857a', '#7a858f', false]
	])('%s', (_, a, b, expected) => {
		expect(isMuddy(a, b)).toBe(expected);
		expect(isMuddy(b, a)).toBe(expected);
	});

	it('measures how much colour the mix keeps', () => {
		expect(cleanness('#c0282d', '#c0282d')).toBeCloseTo(1, 1);
		expect(cleanness('#c0282d', '#2e8b57')).toBeLessThan(0.3);
	});
});
