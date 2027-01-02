import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { toOklch, type Hex } from '../colour/convert';
import { cleanness } from '../colour/mix';
import { toPainterHue } from '../colour/wheel';
import { findBridge } from './bridge';
import { expandCatalogue } from './expand';
import type { CatalogueFile } from './types';

const url = new URL('../../../static/catalogue.json', import.meta.url);
const paints = expandCatalogue(JSON.parse(readFileSync(url, 'utf8')) as CatalogueFile);
const RED = '#c0282d';
const GREEN = '#2e8b57';
const muddy: [Hex, Hex][] = [
	[RED, GREEN],
	[RED, '#1f4fbf'],
	['#e8762c', '#1f5fbf']
];

it('goes from red to green through a yellow or a brown', () => {
	const bridge = findBridge(RED, GREEN, paints, { brands: new Set(['Vallejo']) })!;
	expect(bridge.brand).toBe('Vallejo');
	const hue = toPainterHue(toOklch(bridge.hex).h);
	expect(hue).toBeGreaterThan(40);
	expect(hue).toBeLessThan(130);
});

it.each(muddy)('keeps %s to %s cleaner than mixing them directly', (a, b) => {
	const { hex, name } = findBridge(a, b, paints)!;
	expect(name).not.toMatch(/fluor|neon/i);
	const direct = cleanness(a, b);
	expect(Math.min(cleanness(a, hex), cleanness(hex, b))).toBeGreaterThan(direct);
	expect(findBridge(b, a, paints)?.hex).toBe(hex);
});

it('only uses the given paints', () => {
	const best = findBridge(RED, GREEN, paints)!;
	expect(findBridge(RED, GREEN, paints, { ids: new Set([best.id]) })).toEqual(best);
	expect(findBridge(RED, GREEN, paints, { ids: new Set() })).toBeNull();
});

it('never uses transparent, metallic or suspect paints', () => {
	const best = findBridge(RED, GREEN, paints)!;
	for (const change of [
		{ kind: 'transparent' as const },
		{ kind: 'metallic' as const },
		{ suspect: true }
	]) {
		expect(findBridge(RED, GREEN, [{ ...best, ...change }])).toBeNull();
	}
});

it.each<[string, Hex]>([
	['lighter', '#f4ee42'],
	['darker', '#57460e']
])('never uses a paint much %s than both ends', (_, hex) => {
	const best = findBridge(RED, GREEN, paints)!;
	expect(findBridge(RED, GREEN, [{ ...best, hex }])).toBeNull();
});

it('searches the whole catalogue in under a second', () => {
	findBridge(RED, GREEN, paints);
	const start = performance.now();
	findBridge('#e8762c', '#1f5fbf', paints);
	// Loose on purpose: CI runners are several times slower than a laptop.
	expect(performance.now() - start).toBeLessThan(1000);
});
