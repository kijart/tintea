import type { Paint } from './catalogue/types';
import type { Closeness } from './catalogue/match';
import type { Harmony } from './colour/harmony';
import type { RampRole } from './colour/ramp';
import { m } from './paraglide/messages.js';

export const harmonyLabels: Record<Harmony, { name: () => string; hint: () => string }> = {
	complementary: { name: m.harmony_complementary, hint: m.harmony_complementary_hint },
	split: { name: m.harmony_split, hint: m.harmony_split_hint },
	analogous: { name: m.harmony_analogous, hint: m.harmony_analogous_hint },
	triad: { name: m.harmony_triad, hint: m.harmony_triad_hint },
	tetrad: { name: m.harmony_tetrad, hint: m.harmony_tetrad_hint },
	monochromatic: { name: m.harmony_monochromatic, hint: m.harmony_monochromatic_hint }
};

export const closenessLabels: Record<Closeness, () => string> = {
	veryClose: m.closeness_very_close,
	close: m.closeness_close,
	approximate: m.closeness_approximate
};

export const rampLabels: Record<RampRole, () => string> = {
	deepShadow: m.shade_deep_shadow,
	shadow: m.shade_shadow,
	base: m.base_colour,
	highlight: m.shade_highlight,
	brightHighlight: m.shade_bright_highlight
};

/** Brand, range and code, without the parts that the catalogue lacks. */
export const paintDetail = ({ brand, set, code }: Paint) =>
	[brand, set, code].filter(Boolean).join(' · ');
