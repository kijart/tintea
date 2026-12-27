import { expect, it } from 'vitest';
import { toOklch, type Hex } from './convert';
import { toGrey } from './greyscale';

it.each<Hex>(['#c0282d', '#f2c832', '#1f4fbf', '#000000', '#ffffff', '#808080'])(
	'turns %s into a grey as light as it',
	(hex) => {
		const grey = toGrey(hex);
		expect(grey).toMatch(/^#([0-9a-f]{2})\1\1$/);
		expect(Math.abs(toOklch(grey).l - toOklch(hex).l)).toBeLessThan(0.01);
	}
);
