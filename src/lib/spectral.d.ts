/** The part of spectral.js 3 used here: the package has no types. */
declare module 'spectral.js' {
	export class Color {
		constructor(css: string);
		/** `#RRGGBB`, inside sRGB. */
		toString(): string;
	}
	export function mix(...colours: [colour: Color, amount: number][]): Color;
}
