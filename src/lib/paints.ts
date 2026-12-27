/** Path, for `resolve()`, of the catalogue, optionally open at a brand. */
export function cataloguePath(brand?: string) {
	const suffix = brand ? `&brand=${encodeURIComponent(brand)}` : '';
	return `paints/?view=catalogue${suffix}` as const;
}
