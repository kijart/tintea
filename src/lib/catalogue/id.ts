const slug = (text: string) =>
	text
		.normalize('NFD')
		.replace(/\p{Diacritic}/gu, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');

/** Permanent identifier: saved inventories refer to it, so the format must not change. */
export function paintId(paint: { brand: string; set: string; code: string; name: string }): string {
	return [paint.brand, paint.set, paint.code, paint.name].map(slug).join('/');
}
