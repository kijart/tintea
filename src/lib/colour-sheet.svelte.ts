import type { IndexedPaint } from './catalogue/expand';
import type { Hex } from './colour/convert';

/** Details panel for one colour or one paint, reachable from any swatch. */
class ColourSheetState {
	/** Kept after closing so that the closing animation still has content. */
	hex = $state<Hex | null>(null);
	/** Set when the panel is about a paint rather than a plain colour. */
	paint = $state.raw<IndexedPaint | null>(null);
	isOpen = $state(false);

	open(hex: Hex) {
		this.paint = null;
		this.hex = hex;
		this.isOpen = true;
	}

	openPaint(paint: IndexedPaint) {
		this.open(paint.hex);
		this.paint = paint;
	}

	close() {
		this.isOpen = false;
	}
}

export const colourSheet = new ColourSheetState();
