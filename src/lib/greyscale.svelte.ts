import type { Hex } from './colour/convert';
import { toGrey } from './colour/greyscale';

/**
 * Shows ramps in greys. Shared between tools, and off in each visit. Harmonies are left out: they
 * keep the lightness of the base colour, so most would be the same grey.
 */
class Greyscale {
	on = $state(false);

	toggle() {
		this.on = !this.on;
	}

	/** Colour to paint a large swatch with. */
	shown(hex: Hex): Hex {
		return this.on ? toGrey(hex) : hex;
	}
}

export const greyscale = new Greyscale();
