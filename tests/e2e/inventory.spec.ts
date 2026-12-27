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
