import type { Hex } from './colour/convert';

/** Details panel for one colour, reachable from any swatch. */
class ColourSheetState {
	/** Kept after closing so that the closing animation still has content. */
	hex = $state<Hex | null>(null);
	isOpen = $state(false);

	open(hex: Hex) {
		this.hex = hex;
		this.isOpen = true;
	}

	close() {
		this.isOpen = false;
	}
}

export const colourSheet = new ColourSheetState();
