import { fold } from '../text';
import type { IndexedPaint } from './expand';

/** Paints containing every word of the query in their brand, set, code or name. */
export function searchPaints(
	query: string,
	paints: readonly IndexedPaint[],
	limit = 30
): IndexedPaint[] {
	const text = fold(query).trim();
	if (!text) return [];
	const words = text.split(/\s+/);

	const rank = ({ name }: IndexedPaint) => {
		const folded = fold(name);
		return folded === text ? 0 : folded.startsWith(text) ? 1 : 2;
	};
	return paints
		.filter(({ searchText }) => words.every((word) => searchText.includes(word)))
		.map((paint) => ({ paint, rank: rank(paint) }))
		.sort(
			(a, b) =>
				a.rank - b.rank ||
				a.paint.name.localeCompare(b.paint.name) ||
				a.paint.brand.localeCompare(b.paint.brand)
		)
		.slice(0, limit)
		.map(({ paint }) => paint);
}
