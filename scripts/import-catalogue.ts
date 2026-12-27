/**
 * Regenerates static/catalogue.json from a pinned miniature-paints commit.
 * Run manually with `npm run catalogue:import`; the app build never downloads data.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { paintId } from '../src/lib/catalogue/id';
import type { CatalogueFile, PaintKind, PaintTuple } from '../src/lib/catalogue/types';
import type { Hex } from '../src/lib/colour/convert';
import { classify, isSuspect, parseMarkdown } from './catalogue-rules';

interface Override {
	kind?: PaintKind;
	hex?: Hex;
	exclude?: boolean;
	reviewed?: boolean;
}

const REPOSITORY = 'Arcturus5404/miniature-paints';
const COMMIT = '3dbce76eb67dc99f17b1970ceb386f8a2c816cb9';
/** Colour references rather than paints. */
const EXCLUDED_FILES = ['Pantone.md', 'RAL.md'];
/** Headings the source derives from file names. */
const BRAND_NAMES: Record<string, string> = {
	'A K R C': 'AK Real Colors',
	'Coat D Armes': "Coat d'Arms"
};
const OUTPUT = new URL('../static/catalogue.json', import.meta.url);

async function download(url: string): Promise<Response> {
	const response = await fetch(url);
	if (!response.ok) throw new Error(`${url}: ${response.status}`);
	return response;
}

const overrides = JSON.parse(
	await readFile(new URL('./overrides.json', import.meta.url), 'utf8')
) as Record<string, Override>;

const listing = (await (
	await download(`https://api.github.com/repos/${REPOSITORY}/contents/paints?ref=${COMMIT}`)
).json()) as { name: string }[];

const sources = await Promise.all(
	listing
		.filter(({ name }) => name.endsWith('.md') && !EXCLUDED_FILES.includes(name))
		.map(async ({ name }) => {
			const url = `https://raw.githubusercontent.com/${REPOSITORY}/${COMMIT}/paints/${name}`;
			const { brand, rows } = parseMarkdown(await (await download(url)).text());
			return { brand: BRAND_NAMES[brand] ?? brand, rows };
		})
);

const seen = new Set<string>();
const duplicates: string[] = [];
const suspects: string[] = [];
const summary: Record<string, Record<string, number>> = {};

const brands = sources
	.sort((a, b) => a.brand.localeCompare(b.brand, 'en'))
	.map(({ brand, rows }) => {
		const counts = (summary[brand] = { opaque: 0, transparent: 0, metallic: 0, other: 0 });
		const sets = new Map<string, PaintTuple[]>();

		for (const row of rows) {
			const id = paintId({ brand, ...row });
			if (seen.has(id)) {
				duplicates.push(id);
				continue;
			}
			seen.add(id);

			const override = overrides[id] ?? {};
			const kind = override.exclude ? 'other' : (override.kind ?? classify({ brand, ...row }));
			counts[kind]++;
			if (kind === 'other') continue;

			const hex = override.hex ?? row.hex;
			const suspect = !override.reviewed && isSuspect({ name: row.name, hex, kind });
			if (suspect) suspects.push(`${id} ${hex}`);

			const paints = sets.get(row.set) ?? [];
			paints.push([row.name, row.code, hex.slice(1), kind[0] as PaintTuple[3], suspect ? 1 : 0]);
			sets.set(row.set, paints);
		}
		return { name: brand, sets: [...sets].map(([name, paints]) => ({ name, paints })) };
	});

const unknown = Object.keys(overrides).filter((id) => !seen.has(id));
if (unknown.length) throw new Error(`Overrides for unknown paints:\n${unknown.join('\n')}`);

const file: CatalogueFile = { version: 1, source: `${REPOSITORY}@${COMMIT}`, brands };
await writeFile(OUTPUT, JSON.stringify(file) + '\n');

console.table(summary);
console.log(`Duplicates dropped (${duplicates.length}):\n${duplicates.join('\n')}`);
console.log(`Suspects (${suspects.length}):\n${suspects.join('\n')}`);
