import type { PaintKind } from '../src/lib/catalogue/types';
import { parseHex, toOklch, type Hex } from '../src/lib/colour/convert';

export interface SourceRow {
	name: string;
	code: string;
	set: string;
	hex: Hex;
}

const plainText = (html: string) => html.replace(/<br>/gi, ' ').replace(/&amp;/g, '&');

const cells = (line: string) =>
	line
		.trim()
		.replace(/^\||\|$/g, '')
		.split('|')
		.map((cell) => cell.trim());

/** Reads one miniature-paints file: a `#` heading with the brand and a table of paints. */
export function parseMarkdown(markdown: string): { brand: string; rows: SourceRow[] } {
	const lines = markdown.split('\n');
	const brand = lines
		.find((line) => line.startsWith('# '))
		?.slice(2)
		.trim();
	const [header, , ...body] = lines.filter((line) => line.startsWith('|')).map(cells);
	if (!brand || !header) throw new Error('Missing brand heading or table');

	const rows = body.map((row) => {
		const cell = (column: string) => {
			const value = row[header.indexOf(column)] ?? '';
			return value === 'null' ? '' : value;
		};
		const hex = parseHex(/#[0-9a-f]{6}/i.exec(cell('Hex'))?.[0] ?? '');
		const name = plainText(cell('Name')) || cell('Code');
		if (!name || !hex) throw new Error(`${brand}: cannot read row "${row.join(' | ')}"`);
		return { name, code: cell('Code'), set: cell('Set'), hex };
	});
	return { brand, rows };
}

type Kind = PaintKind | 'other';
type Rule = [kind: Kind, matches: (paint: { set: string; name: string }) => boolean];

/** Ordered: the first matching rule wins. The source does not say what kind each paint is. */
const RULES: Rule[] = [
	['other', ({ set }) => /primer|weathering fx|special fx/i.test(set)],
	[
		'other',
		({ name }) =>
			/\b(varnish|thinner|retarder|cleaner|reducer|sealer|flow improver|flat base|additive|primer)\b/i.test(
				name
			) || /\bmedium$|^medium xpress$|super clear|^clear( base)?$|\b(flat|gloss) clear$/i.test(name)
	],
	[
		'metallic',
		({ set }) => /metallic|pearl|^metal colors?$|^liquid gold$|metal n alchemy/i.test(set)
	],
	[
		'transparent',
		({ set }) =>
			/wash|speedpaint|\bink|xpress color|transparent|clear color|^(contrast|shade|glaze|technical)$|instant colors|quick gen|warpaints tone/i.test(
				set
			)
	],
	[
		'metallic',
		({ name }) =>
			/\b(metallic|iridescent|interference|pearlescent|pearlcoat|gun metal)\b|\b(pearl|gold|silver|copper|brass|bronze|steel|aluminium|aluminum|chrome|gunmetal|iron|metal)$/i.test(
				name
			)
	],
	// Elsewhere, "Pearl" often names a flat colour, such as Pearl Grey.
	[
		'metallic',
		({ set, name }) => /^(tamiya spray|lacquer paint)$/i.test(set) && /^pearl\b/i.test(name)
	],
	[
		'transparent',
		({ name }) => /\b(wash|ink|glaze|clear)$|^(clear|transparent|candy)\b/i.test(name)
	]
];

export function classify(paint: { brand: string; set: string; name: string }): Kind {
	return RULES.find(([, matches]) => matches(paint))?.[0] ?? 'opaque';
}

/** Flags opaque paints whose colour contradicts their name. */
export function isSuspect({
	name,
	hex,
	kind
}: {
	name: string;
	hex: Hex;
	kind: PaintKind;
}): boolean {
	if (kind !== 'opaque') return false;
	const { l } = toOklch(hex);
	const nearWhite = /^#(f[89a-f]){3}$/.test(hex);
	return (
		(nearWhite && !/white|snow|ivory|blanc|branco/i.test(name)) ||
		(/\b(dark|black)\b/i.test(name) && l > 0.8) ||
		(/\bwhite\b/i.test(name) && l < 0.5)
	);
}
