import { expect, test, type Page } from '@playwright/test';
import { expectAccessible } from './accessibility';
import { FLAT_RED, MEPHISTON_RED, ownPaints } from './owned';

const main = (page: Page) => page.getByRole('main');
const openRange = async (page: Page, name: string) => {
	await page.getByText(name, { exact: true }).click();
};

test('adds several paints in a row and keeps them', async ({ page }) => {
	await page.goto('./paints/');
	await page.getByRole('link', { name: 'Add paints' }).click();
	await page.getByRole('combobox', { name: 'Brand' }).selectOption('Citadel Colour');
	await openRange(page, 'Base');
	const names = ['Mephiston Red', 'Macragge Blue', 'Averland Sunset'];
	for (const name of names) {
		await page.getByRole('checkbox', { name: new RegExp(`^${name}`) }).check();
	}
	await expect(page.getByText(/^3 of \d+$/)).toBeVisible();
	await page.reload();
	await page.getByRole('link', { name: 'Mine' }).click();
	await expect(main(page).getByRole('checkbox')).toHaveCount(3);
	for (const name of names) {
		await expect(page.getByRole('checkbox', { name: new RegExp(`^${name}`) })).toBeChecked();
	}
});

test('works with the keyboard alone', async ({ page }) => {
	await page.goto('./paints/?view=catalogue&brand=Citadel%20Colour');
	const range = page.locator('summary', { hasText: 'Base' });
	await range.focus();
	await page.keyboard.press('Enter');
	await expect(main(page).getByRole('checkbox').first()).toBeVisible();
	await page.keyboard.press('Tab');
	await expect(main(page).getByRole('checkbox').first()).toBeFocused();
	await page.keyboard.press('Space');
	await expect(main(page).getByRole('checkbox').first()).toBeChecked();
});

test('searches the whole catalogue', async ({ page }) => {
	await page.goto('./paints/?view=catalogue');
	await page.getByRole('searchbox', { name: 'Search paints' }).fill('70.957');
	await page.getByRole('checkbox', { name: /^Flat Red/ }).check();
	await page.getByRole('searchbox', { name: 'Search paints' }).fill('zzzz');
	await expect(page.getByText('No paints found')).toBeVisible();
});

test('filters owned paints, and leaves a removed one in place until leaving', async ({ page }) => {
	await ownPaints(page, [MEPHISTON_RED, FLAT_RED]);
	await page.goto('./paints/');
	await expect(page.getByRole('heading', { level: 2 })).toHaveText(['Citadel Colour', 'Vallejo']);
	await page.getByRole('searchbox', { name: 'Search paints' }).fill('flat');
	await expect(main(page).getByRole('checkbox')).toHaveCount(1);
	const flatRed = page.getByRole('checkbox', { name: /^Flat Red/ });
	await flatRed.uncheck();
	await expect(flatRed).toBeFocused();
	await expect(page.getByText('Paints: 1')).toBeVisible();
	await page.reload();
	await expect(main(page).getByRole('checkbox')).toHaveCount(1);
	await expect(page.getByRole('checkbox', { name: /^Mephiston Red/ })).toBeChecked();
});

test('keeps paints that the catalogue no longer has', async ({ page }) => {
	await ownPaints(page, ['gone/range//old-paint', MEPHISTON_RED]);
	await page.goto('./paints/');
	await expect(page.getByRole('heading', { level: 2, name: 'Unavailable' })).toBeVisible();
	await page.getByRole('checkbox', { name: 'gone/range//old-paint' }).uncheck();
	await expect(page.getByText('Paints: 1')).toBeVisible();
	await page.reload();
	await expect(main(page).getByRole('checkbox')).toHaveCount(1);
	await expect(page.getByRole('heading', { name: 'Unavailable' })).toBeHidden();
});

test('Back returns to the previous view', async ({ page }) => {
	await page.goto('./paints/');
	await page.getByRole('link', { name: 'Catalogue' }).click();
	await page.getByRole('combobox', { name: 'Brand' }).selectOption('Vallejo');
	await expect(page).toHaveURL(/brand=Vallejo/);
	await page.goBack();
	await expect(page.getByRole('combobox', { name: 'Brand' })).toHaveValue('');
	await page.goBack();
	await expect(page.getByRole('link', { name: 'Mine' })).toHaveAttribute('aria-current', 'page');
});

test('an unknown brand in a link shows the brand choice', async ({ page }) => {
	await page.goto('./paints/?view=catalogue&brand=Nope');
	await expect(page.getByRole('combobox', { name: 'Brand' })).toHaveValue('');
});

test('says when paints cannot be saved', async ({ page }) => {
	await page.addInitScript(() => {
		indexedDB.open = () => {
			throw new DOMException('Blocked', 'SecurityError');
		};
	});
	await page.goto('./paints/?view=catalogue&brand=Citadel%20Colour');
	await expect(page.getByText(/cannot be saved/)).toBeVisible();
	await openRange(page, 'Base');
	await page.getByRole('checkbox', { name: /^Mephiston Red/ }).check();
	await page.getByRole('link', { name: 'Mine' }).click();
	await expect(page.getByRole('checkbox', { name: /^Mephiston Red/ })).toBeChecked();
});

test('opens the largest range quickly', async ({ page }) => {
	await page.goto('./paints/?view=catalogue&brand=Mr%20Paint');
	const range = page.locator('details').filter({ hasText: 'of 422' });
	await expect(range).toBeVisible();
	const elapsed = await range.locator('summary').evaluate(async (summary: HTMLElement) => {
		const start = performance.now();
		summary.click();
		await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve)));
		return performance.now() - start;
	});
	await expect(range.getByRole('checkbox')).toHaveCount(422);
	// Loose on purpose: CI runners are several times slower than a laptop.
	expect(elapsed).toBeLessThan(1000);
});

test('has no accessibility violations in either view', async ({ page }) => {
	await page.goto('./paints/');
	await expect(page.getByRole('link', { name: 'Add paints' })).toBeVisible();
	await expectAccessible(page);
	await page.goto('./paints/?view=catalogue&brand=Citadel%20Colour');
	await openRange(page, 'Base');
	await page.getByRole('checkbox', { name: /^Mephiston Red/ }).check();
	await expectAccessible(page);
	await page.getByRole('link', { name: 'Mine' }).click();
	await expect(main(page).getByRole('checkbox')).toHaveCount(1);
	await expectAccessible(page);
});

test('a chosen brand also limits the search', async ({ page }) => {
	await page.goto('./paints/?view=catalogue');
	await page.getByRole('searchbox', { name: 'Search paints' }).fill('red');
	const rows = main(page)
		.getByRole('listitem')
		.filter({ has: page.getByRole('checkbox') });
	await expect(rows.filter({ hasNotText: 'Vallejo' }).first()).toBeVisible();
	await page.getByRole('combobox', { name: 'Brand' }).selectOption('Vallejo');
	await expect(rows.first()).toBeVisible();
	await expect(rows.filter({ hasNotText: 'Vallejo' })).toHaveCount(0);
});

test('a paint removed from its details stays listed until leaving', async ({ page }) => {
	await ownPaints(page, [MEPHISTON_RED, FLAT_RED]);
	await page.goto('./paints/');
	const details = page.getByRole('button', { name: 'Flat Red: details' });
	await details.click();
	await page.getByRole('dialog').getByRole('checkbox', { name: 'In my paints' }).uncheck();
	await expect(page.getByText('Paints: 1')).toBeAttached();
	await page.keyboard.press('Escape');
	await expect(page.getByRole('dialog')).toBeHidden();
	await expect(details).toBeFocused();
	await expect(page.getByRole('checkbox', { name: /^Flat Red/ })).not.toBeChecked();
	await page.reload();
	await expect(main(page).getByRole('checkbox')).toHaveCount(1);
});

test('searching owned paints finds unavailable ones', async ({ page }) => {
	await ownPaints(page, ['gone/range//old-paint', MEPHISTON_RED]);
	await page.goto('./paints/');
	const search = page.getByRole('searchbox', { name: 'Search paints' });
	await search.fill('old paint');
	await expect(main(page).getByRole('checkbox')).toHaveCount(1);
	await expect(page.getByRole('checkbox', { name: 'gone/range//old-paint' })).toBeVisible();
	await expect(page.getByText('No paints found')).toBeHidden();
	await search.fill('mephiston');
	await expect(page.getByRole('checkbox', { name: /^Mephiston Red/ })).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Unavailable' })).toBeHidden();
	await search.fill('zzzz');
	await expect(page.getByText('No paints found')).toBeVisible();
});

test('going back to the catalogue keeps its ranges open', async ({ page }) => {
	await page.goto('./paints/?view=catalogue&brand=Citadel%20Colour');
	await openRange(page, 'Base');
	await page.getByRole('button', { name: 'Mephiston Red: details' }).click();
	await page.getByRole('link', { name: 'Combine this colour' }).click();
	await expect(page.getByRole('heading', { level: 1, name: 'Combine' })).toBeVisible();
	await page.goBack();
	await expect(page.getByRole('checkbox', { name: /^Mephiston Red/ })).toBeVisible();
});
