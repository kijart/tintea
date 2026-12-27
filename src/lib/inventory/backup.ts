const APP = 'tintea';
const VERSION = 1;

export type BackupError = 'notJson' | 'notTintea' | 'newerVersion' | 'invalid';

export function createBackup(ids: Iterable<string>, now: Date): string {
	const backup = {
		app: APP,
		version: VERSION,
		exportedAt: now.toISOString(),
		paints: [...ids].sort()
	};
	return JSON.stringify(backup, null, '\t') + '\n';
}

/** Identifiers are not checked against the catalogue: unknown ones are kept. */
export function readBackup(text: string): { ids: string[] } | { error: BackupError } {
	let data: unknown;
	try {
		data = JSON.parse(text);
	} catch {
		return { error: 'notJson' };
	}

	const { app, version, paints } = (data ?? {}) as Record<string, unknown>;
	if (app !== APP) return { error: 'notTintea' };
	if (typeof version !== 'number' || version < 1) return { error: 'invalid' };
	if (version > VERSION) return { error: 'newerVersion' };
	const isId = (id: unknown): id is string => typeof id === 'string' && id !== '';
	if (!Array.isArray(paints) || !paints.every(isId)) return { error: 'invalid' };
	return { ids: [...new Set(paints)].sort() };
}
