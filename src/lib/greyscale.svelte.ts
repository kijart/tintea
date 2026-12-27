import type { Hex } from './colour/convert';
import { toGrey } from './colour/greyscale';

/** Shows palettes and ramps in greys. Shared between tools, and off in each visit. */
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
