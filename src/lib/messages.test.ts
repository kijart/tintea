import { expect, it } from 'vitest';
import en from '../../messages/en.json';
import es from '../../messages/es.json';

it('has the same messages in every language', () => {
	expect(Object.keys(es).sort()).toEqual(Object.keys(en).sort());
});

it('has no empty message', () => {
	for (const messages of [en, es]) {
		expect(Object.values(messages).filter((text) => !text.trim())).toEqual([]);
	}
});
