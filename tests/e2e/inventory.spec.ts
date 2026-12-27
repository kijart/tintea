import { expect, test, type Page } from '@playwright/test';
import { expectAccessible } from './accessibility';
import { FLAT_RED, MEPHISTON_RED, ownPaints } from './owned';

const results = (page: Page) => page.getByRole('region', { name: 'Result' });
const onlyMine = (page: Page) => page.getByRole('switch', { name: 'Only my paints' });

test('limits every suggestion to owned paints, and remembers it', async ({ page }) => {
	await ownPaints(page, [MEPHISTON_RED, FLAT_RED]);
	await page.goto('./combine/?c=960c09');
	await onlyMine(page).check();
	await expect(page.getByRole('button', { name: /Brands/ })).toBeHidden();

	const check = async () => {
		await expect(results(page).getByRole('listitem').getByText('Mephiston Red')).toBeVisible();
		await expect(results(page).getByText('No close paint')).toBeVisible();
	};
	await check();
	await page.reload();
	await expect(onlyMine(page)).toBeChecked();
	await check();

	await results(page).getByRole('button', { name: '#960c09: details' }).click();
	const paints = page.getByRole('dialog').getByRole('list', { name: 'Closest paints' });
	await expect(paints.getByRole('listitem').first()).toContainText('Mephiston Red');
	for (const text of await paints.getByRole('listitem').allTextContents()) {
		expect(text).toMatch(/Mephiston Red|Flat Red/);
	}
	await page.getByRole('dialog').getByRole('switch', { name: 'Only my paints' }).uncheck();
	await expect(paints.getByRole('listitem')).toHaveCount(3);
	await page.keyboard.press('Escape');
	await expect(page.getByRole('button', { name: /Brands/ })).toBeVisible();
});

test('explains how to add paints when there are none', async ({ page }) => {
	await page.goto('./combine/?c=960c09');
	await onlyMine(page).check();
	await expect(results(page).getByText('No paints added yet').first()).toBeVisible();
	await expectAccessible(page);
	await page.getByRole('link', { name: 'Add paints' }).click();
	await expect(page.getByRole('heading', { level: 1, name: 'My paints' })).toBeVisible();
});

const sheet = (page: Page) => page.getByRole('dialog');
const equivalents = (page: Page) =>
	sheet(page).getByRole('region', { name: 'Equivalents in other brands' });

test('shows a suggested paint with its equivalents, and adds it', async ({ page }) => {
	await page.goto('./combine/?c=960c09');
	const base = results(page).getByRole('listitem').first();
	const suggestion = base.getByRole('button', { name: /Mephiston Red/ });
	await suggestion.click();

	const title = sheet(page).getByRole('heading', { name: 'Mephiston Red' });
	await expect(title).toBeVisible();
	const items = equivalents(page).getByRole('listitem');
	await expect(items).toHaveCount(3);
	for (const text of await items.allTextContents()) expect(text).not.toContain('Citadel');

	await sheet(page).getByRole('checkbox', { name: 'In my paints' }).check();
	await page.keyboard.press('Escape');
	await expect(suggestion).toBeFocused();
	await expect(suggestion).toContainText('Mine');

	await page.getByRole('combobox', { name: 'Paint or hex code' }).fill('mephiston red');
	await expect(page.getByRole('option', { name: /Mine/ }).first()).toBeVisible();
});

test('moves from one paint to another inside the sheet', async ({ page }) => {
	await page.goto('./combine/?c=960c09');
	await results(page)
		.getByRole('button', { name: /Mephiston Red/ })
		.first()
		.click();
	const next = equivalents(page).getByRole('button').first();
	const name = await next.locator('.font-medium').first().textContent();
	await next.click();
	await expect(sheet(page).getByRole('heading', { level: 2 })).toHaveText(name!);
	await expect(sheet(page).getByRole('heading', { level: 2 })).toBeFocused();
});

test('uses owned paints as equivalents when suggestions are limited', async ({ page }) => {
	await ownPaints(page, [MEPHISTON_RED, FLAT_RED]);
	await page.goto('./combine/?c=a12b29');
	await onlyMine(page).check();
	await results(page)
		.getByRole('button', { name: /Flat Red/ })
		.first()
		.click();
	await expect(equivalents(page).getByText(/Mephiston Red|No close paint/)).toBeVisible();
	await expect(equivalents(page).getByText('Vallejo')).toHaveCount(0);
});

test('explains why a metallic paint has no equivalents', async ({ page }) => {
	await page.goto('./paints/?view=catalogue');
	await page.getByRole('searchbox', { name: 'Search paints' }).fill('citadel base leadbelcher');
	await page.getByRole('button', { name: 'Leadbelcher: details' }).click();
	await expect(equivalents(page).getByText(/not representative/)).toBeVisible();
	await expect(equivalents(page).getByRole('listitem')).toHaveCount(0);
	await expectAccessible(page);
});

test('has no accessibility violations in the paint details', async ({ page }) => {
	await page.goto('./combine/?c=960c09');
	await results(page)
		.getByRole('button', { name: /Mephiston Red/ })
		.first()
		.click();
	await expect(equivalents(page).getByRole('listitem').first()).toBeVisible();
	await expectAccessible(page);
});

test('moves the focus into the sheet when it opens', async ({ page }) => {
	await page.goto('./combine/?c=960c09');
	await results(page)
		.getByRole('button', { name: /Mephiston Red/ })
		.first()
		.click();
	await expect(sheet(page)).toBeVisible();
	await expect
		.poll(() => sheet(page).evaluate((dialog) => dialog.contains(document.activeElement)))
		.toBe(true);
});
