import { expect, it } from 'vitest';
import { createBackup, readBackup } from './backup';

const now = new Date('2026-12-27T10:00:00Z');

it('restores what it wrote, including paints the catalogue does not have', () => {
	const text = createBackup(new Set(['b/x//b', 'gone/x//a']), now);
	expect(JSON.parse(text)).toEqual({
		app: 'tintea',
		version: 1,
		exportedAt: '2026-12-27T10:00:00.000Z',
		paints: ['b/x//b', 'gone/x//a']
	});
	expect(readBackup(text)).toEqual({ ids: ['b/x//b', 'gone/x//a'] });
});

it('removes duplicates and sorts', () => {
	const text = JSON.stringify({ app: 'tintea', version: 1, paints: ['b', 'a', 'b'] });
	expect(readBackup(text)).toEqual({ ids: ['a', 'b'] });
});

it.each([
	['', 'notJson'],
	['{"app":', 'notJson'],
	['null', 'notTintea'],
	['[]', 'notTintea'],
	['{"app":"other","version":1,"paints":[]}', 'notTintea'],
	['{"app":"tintea","version":2,"paints":[]}', 'newerVersion'],
	['{"app":"tintea","version":"1","paints":[]}', 'invalid'],
	['{"app":"tintea","version":0,"paints":[]}', 'invalid'],
	['{"app":"tintea","version":1}', 'invalid'],
	['{"app":"tintea","version":1,"paints":["a",3]}', 'invalid'],
	['{"app":"tintea","version":1,"paints":[""]}', 'invalid']
])('rejects %s as %s', (text, error) => expect(readBackup(text)).toEqual({ error }));
