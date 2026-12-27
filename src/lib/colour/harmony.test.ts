import { expect, it } from 'vitest';
import { harmonyColours } from './harmony';

it.each([
	['complementary', 2],
	['split', 3],
	['analogous', 3],
	['triad', 3],
	['tetrad', 4],
	['monochromatic', 5]
] as const)('%s returns %d colours, base first', (harmony, count) => {
	const colours = harmonyColours('#2f6fde', harmony);
	expect(colours).toHaveLength(count);
	expect(colours[0]).toBe('#2f6fde');
});

it.each(['#000000', '#ffffff', '#808080'] as const)(
	'monochromatic %s has 5 distinct colours',
	(hex) => expect(new Set(harmonyColours(hex, 'monochromatic')).size).toBe(5)
);
