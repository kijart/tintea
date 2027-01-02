import { describe, expect, it } from 'vitest';
import { toOklch, type Hex } from './convert';
import { shadeRamp } from './ramp';
import { toPainterHue } from './wheel';

const roles = (base: Hex) => shadeRamp(base).map(({ role }) => role);
const colour = (base: Hex, role: string) =>
	toOklch(shadeRamp(base).find((step) => step.role === role)!.hex);
const painterHue = (base: Hex, role: string) => toPainterHue(colour(base, role).h);

describe('shadeRamp', () => {
	it.each<Hex>([
		'#9a1115',
		'#f2c832',
		'#1f4fbf',
		'#2e8b57',
		'#d9a07a',
		'#808080',
		'#ffff00',
		'#ffff69'
	])('goes from the darkest to the lightest around %s', (base) => {
		const ramp = shadeRamp(base);
		expect(ramp.map(({ role }) => role)).toEqual([
			'deepShadow',
			'shadow',
			'base',
			'highlight',
			'brightHighlight'
		]);
		expect(ramp[2].hex).toBe(base);
		const lightness = ramp.map(({ hex }) => toOklch(hex).l);
		expect(lightness).toEqual([...lightness].sort((a, b) => a - b));
	});

	it('moves red towards violet in the shadows and towards orange in the lights', () => {
		expect(painterHue('#9a1115', 'deepShadow')).toBeGreaterThan(270);
		expect(painterHue('#9a1115', 'brightHighlight')).toBeGreaterThan(10);
		expect(painterHue('#9a1115', 'brightHighlight')).toBeLessThan(60);
	});

	it('moves blue towards violet in the shadows', () =>
		expect(painterHue('#1f4fbf', 'deepShadow')).toBeGreaterThan(
			toPainterHue(toOklch('#1f4fbf').h) + 5
		));

	it.each<Hex>(['#f2c832', '#c8962e'])('shades yellow %s with ochre, not green', (base) => {
		const { h, c } = colour(base, 'deepShadow');
		expect(h).toBeLessThan(90);
		expect(h).toBeGreaterThan(40);
		expect(c).toBeGreaterThan(0.05);
	});

	it('only changes the lightness of a neutral colour', () => {
		for (const { hex } of shadeRamp('#808080')) expect(toOklch(hex).c).toBeLessThan(0.01);
	});

	it('keeps the hue of a colour close to grey', () => {
		const { h } = toOklch('#8f8a84');
		expect(Math.abs(colour('#8f8a84', 'deepShadow').h - h)).toBeLessThan(5);
	});

	it('keeps a step that differs from the base, even when the one between does not', () => {
		expect(roles('#e4e8f4')).toEqual(['deepShadow', 'shadow', 'base', 'brightHighlight']);
		expect(roles('#eae9cb')).toContain('brightHighlight');
	});

	it('leaves out steps that look the same', () => {
		expect(roles('#fafafa')).toEqual(['deepShadow', 'shadow', 'base']);
		expect(roles('#ffffff')).toEqual(['deepShadow', 'shadow', 'base']);
		expect(roles('#0a0a0a')).toEqual(['base', 'highlight', 'brightHighlight']);
		expect(roles('#000000')).toEqual(['base', 'highlight', 'brightHighlight']);
	});
});
