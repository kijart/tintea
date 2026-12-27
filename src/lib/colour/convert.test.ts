import { describe, expect, it } from 'vitest';
import { fromOklch, isNeutral, parseHex, toOklch } from './convert';

describe('parseHex', () => {
	it('normalises valid input', () => {
		expect(parseHex('F00')).toBe('#ff0000');
		expect(parseHex(' #2F6FDE ')).toBe('#2f6fde');
	});

	it.each(['', 'zzz', '#12', '#1234567', 'red'])('rejects "%s"', (input) =>
		expect(parseHex(input)).toBeNull()
	);
});

describe('oklch', () => {
	it('round-trips a colour', () => expect(fromOklch(toOklch('#2f6fde'))).toBe('#2f6fde'));

	it('reports hue 0 for greys', () => expect(toOklch('#808080').h).toBe(0));

	it('maps out-of-gamut colours into sRGB without shifting the hue', () => {
		const { h } = toOklch(fromOklch({ l: 0.6, c: 0.4, h: 145 }));
		expect(Math.abs(h - 145)).toBeLessThan(5);
	});
});

it('detects neutral colours', () => {
	expect(isNeutral('#808080')).toBe(true);
	expect(isNeutral('#e02020')).toBe(false);
});
