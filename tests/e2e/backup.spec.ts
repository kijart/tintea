import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { expectAccessible } from './accessibility';
import { FLAT_RED, MEPHISTON_RED, ownPaints } from './owned';

const section = (page: Page) => page.getByRole('region', { name: 'My paints backup' });
const choose = (page: Page, content: string | object) =>
	section(page)
		.getByLabel('Import')
		.setInputFiles({
			name: 'backup.json',
			mimeType: 'application/json',
			buffer: Buffer.from(typeof content === 'string' ? content : JSON.stringify(content))
		});
const backup = (...paints: string[]) => ({ app: 'tintea', version: 1, paints });
const expectOwned = async (page: Page, names: RegExp[]) => {
	await page.goto('./paints/');
	const rows = page.getByRole('main').getByRole('checkbox');
	await expect(rows).toHaveCount(names.length);
	for (const name of names) await expect(page.getByRole('checkbox', { name })).toBeChecked();
};

test('exports a file that restores the paints', async ({ page }) => {
	await ownPaints(page, [MEPHISTON_RED, FLAT_RED, 'gone/x//old']);
	await page.goto('./settings/');
	const [download] = await Promise.all([
		page.waitForEvent('download'),
		section(page).getByRole('button', { name: 'Export' }).click()
	]);
	expect(download.suggestedFilename()).toMatch(/^tintea-paints-\d{4}-\d{2}-\d{2}\.json$/);
	const text = await readFile(await download.path(), 'utf8');

	await choose(page, backup());
	await section(page).getByRole('button', { name: 'Replace my paints' }).click();
	await section(page).getByRole('button', { name: 'Replace', exact: true }).click();
	await expect(section(page).getByText('Paints: 0')).toBeVisible();

	await choose(page, text);
	await expect(section(page).getByText('Paints in the file: 3')).toBeVisible();
	await expect(section(page).getByText('Not in the catalogue: 1')).toBeVisible();
	await section(page).getByRole('button', { name: 'Add to my paints' }).click();
	await expect(section(page).getByText('Paints: 3')).toBeVisible();
	await expectOwned(page, [/^Mephiston Red/, /^Flat Red/, /old/]);
});

test('adds to the existing paints by default', async ({ page }) => {
	await ownPaints(page, [MEPHISTON_RED]);
	await page.goto('./settings/');
	await choose(page, backup(MEPHISTON_RED, FLAT_RED));
	await expect(section(page).getByText('New: 1')).toBeVisible();
	await section(page).getByRole('button', { name: 'Add to my paints' }).click();
	await expect(section(page).getByText('Paints: 2')).toBeVisible();
	await expectOwned(page, [/^Mephiston Red/, /^Flat Red/]);
});

test('asks before replacing, and cancelling changes nothing', async ({ page }) => {
	await ownPaints(page, [MEPHISTON_RED]);
	await page.goto('./settings/');
	await choose(page, backup(FLAT_RED));
	await section(page).getByRole('button', { name: 'Replace my paints' }).click();
	await expect(section(page).getByText('Paints that will be removed: 1')).toBeVisible();
	await expectAccessible(page);
	await section(page).getByRole('button', { name: 'Cancel' }).click();
	await expectOwned(page, [/^Mephiston Red/]);

	await page.goto('./settings/');
	await choose(page, backup(FLAT_RED));
	await section(page).getByRole('button', { name: 'Replace my paints' }).click();
	await section(page).getByRole('button', { name: 'Replace', exact: true }).click();
	await expect(section(page).getByRole('group')).toBeHidden();
	await expectOwned(page, [/^Flat Red/]);
});

test('explains why a file cannot be used, and accepts it again', async ({ page }) => {
	await ownPaints(page, [MEPHISTON_RED]);
	await page.goto('./settings/');
	for (const [content, reason] of [
		['not json', 'not a valid JSON file'],
		[{ app: 'other' }, 'not a Tintea backup'],
		[{ app: 'tintea', version: 9, paints: [] }, 'newer version'],
		[{ app: 'tintea', version: 1, paints: [4] }, 'damaged'],
		['x'.repeat(5 * 1024 * 1024 + 1), 'too large']
	] as const) {
		await choose(page, content);
		await expect(section(page).getByRole('alert')).toContainText(reason);
	}
	await expect(section(page).getByRole('button', { name: 'Add to my paints' })).toBeHidden();

	await choose(page, backup(FLAT_RED));
	await expect(section(page).getByRole('alert')).toBeEmpty();
	await section(page).getByRole('button', { name: 'Cancel' }).click();
	await choose(page, backup(FLAT_RED));
	await expect(section(page).getByText('Paints in the file: 1')).toBeVisible();
	await expectOwned(page, [/^Mephiston Red/]);
});

test('has nothing to export without paints', async ({ page }) => {
	await page.goto('./settings/');
	await expect(section(page).getByRole('button', { name: 'Export' })).toBeDisabled();
});

test('counts paints added in another window before replacing', async ({ page, context }) => {
	await page.goto('./settings/');
	await expect(section(page).getByText('Paints: 0')).toBeVisible();
	const other = await context.newPage();
	await other.goto('./paints/?view=catalogue');
	await other.getByRole('searchbox', { name: 'Search paints' }).fill('70.957');
	await other.getByRole('checkbox', { name: /^Flat Red/ }).check();

	await expect(section(page).getByText('Paints: 1')).toBeVisible();
	await choose(page, backup(MEPHISTON_RED));
	await section(page).getByRole('button', { name: 'Replace my paints' }).click();
	await expect(section(page).getByText('Paints that will be removed: 1')).toBeVisible();
});

test('warns when imported paints cannot be saved', async ({ page }) => {
	await page.addInitScript(() => {
		indexedDB.open = () => {
			throw new DOMException('Blocked', 'SecurityError');
		};
	});
	await page.goto('./settings/');
	await expect(section(page).getByText(/cannot be saved/)).toBeVisible();
	await page.goto('./paints/?view=catalogue');
	await page.getByRole('searchbox', { name: 'Search paints' }).fill('70.957');
	await page.getByRole('button', { name: 'Flat Red: details' }).click();
	await expect(page.getByRole('dialog').getByText(/cannot be saved/)).toBeVisible();
});

test('says when a file cannot be read', async ({ page }) => {
	await page.addInitScript(() => {
		File.prototype.text = () => Promise.reject(new DOMException('Gone', 'NotReadableError'));
	});
	await page.goto('./settings/');
	await choose(page, backup(FLAT_RED));
	await expect(section(page).getByRole('alert')).toContainText('could not be read');
});

test('changing the language keeps the import preview, and leaving discards it', async ({
	page
}) => {
	await page.goto('./settings/');
	await choose(page, backup(FLAT_RED));
	await expect(section(page).getByText('Paints in the file: 1')).toBeVisible();
	await page.getByText('Español', { exact: true }).click();
	await expect(page.getByText('Pinturas en el archivo: 1')).toBeVisible();
	await page.getByText('English', { exact: true }).click();
	await expect(section(page).getByText('Paints in the file: 1')).toBeVisible();
	await page.getByRole('link', { name: 'Home' }).click();
	await page.getByRole('link', { name: 'Settings' }).click();
	await expect(section(page)).toBeVisible();
	await expect(section(page).getByRole('group')).toBeHidden();
});
