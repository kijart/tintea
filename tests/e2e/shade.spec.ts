import { expect, test, type Page } from '@playwright/test';
import { expectAccessible } from './accessibility';
import { MEPHISTON_RED, ownPaints } from './owned';

const result = (page: Page) => page.getByRole('region', { name: 'Result' });
const steps = (page: Page) => result(page).getByRole('heading', { level: 3 });
const paints = (page: Page) =>
	result(page).getByRole('list', { name: 'Closest paints' }).getByRole('listitem');

test('shows shadows and highlights with paints', async ({ page }) => {
	await page.goto('./');
	await page.getByRole('main').getByRole('link', { name: 'Shade and light' }).click();
	await expect(page.getByText('Pick a colour to start')).toBeVisible();
	await page.getByRole('combobox', { name: 'Paint or hex code' }).fill('#9a1115');
	await page.getByRole('option', { name: '#9a1115' }).click();
	await expect(page).toHaveURL(/shade\/\?c=9a1115$/);
	await expect(steps(page)).toHaveCount(5);
	await expect(steps(page).nth(2)).toHaveText('#9a1115');
	for (const role of ['Deep shadow', 'Shadow', 'Base colour', 'Highlight', 'Bright highlight']) {
		await expect(result(page).getByText(role, { exact: true })).toBeVisible();
	}
	await expect(paints(page).first()).toBeVisible();
	await expectAccessible(page);
});

test('shows search results without overlaps', async ({ page }) => {
	await page.goto('./shade/');
	await page.getByRole('combobox', { name: 'Paint or hex code' }).fill('blue');
	const options = page.getByRole('option');
	await expect(options.nth(10)).toBeAttached();
	const overflowing = await options.evaluateAll(
		(all) =>
			all.filter((option) => {
				const box = option.getBoundingClientRect();
				return [...option.children].some((child) => {
					const { top, bottom } = child.getBoundingClientRect();
					return top < box.top || bottom > box.bottom;
				});
			}).length
	);
	expect(overflowing).toBe(0);
});

test('keeps the highlighted search result in view with the keyboard', async ({ page }) => {
	await page.goto('./shade/');
	const input = page.getByRole('combobox', { name: 'Paint or hex code' });
	await input.fill('blue');
	const options = page.getByRole('option');
	await expect(options.nth(10)).toBeAttached();
	for (let i = 0; i < 10; i++) await input.press('ArrowDown');
	await expect(options.nth(10)).toHaveAttribute('data-highlighted');
	await expect(options.nth(10)).toBeInViewport({ ratio: 0.9 });
});

test('explains missing highlights and shadows', async ({ page }) => {
	await page.goto('./shade/?c=ffffff');
	await expect(steps(page)).toHaveCount(3);
	await expect(page.getByText('so light that some highlights')).toBeVisible();
	await page.goto('./shade/?c=000000');
	await expect(steps(page)).toHaveCount(3);
	await expect(page.getByText('so dark that some shadows')).toBeVisible();
	await page.goto('./shade/?c=9a1115');
	await expect(steps(page)).toHaveCount(5);
	await expect(page.getByText(/would look the same/)).toHaveCount(0);
});

for (const query of ['', '?c=', '?c=zzz']) {
	test(`shows the empty state for "${query}"`, async ({ page }) => {
		await page.goto(`./shade/${query}`);
		await expect(page.getByText('Pick a colour to start')).toBeVisible();
		await expect(result(page)).toHaveCount(0);
	});
}

test('limits paints to owned ones', async ({ page }) => {
	await ownPaints(page, [MEPHISTON_RED]);
	await page.goto('./shade/?c=960c09');
	await page.getByRole('switch', { name: 'Only my paints' }).check();
	await expect(result(page).getByText('No close paint').first()).toBeVisible();
	await expect(paints(page).first()).toBeVisible();
	for (const text of await paints(page).allTextContents()) expect(text).toContain('Mephiston Red');
});

test('is reached from the colour sheet, and opens it from a step', async ({ page }) => {
	await page.goto('./combine/?c=9a1115');
	await page.getByRole('button', { name: '#9a1115: details' }).click();
	await page.getByRole('dialog').getByRole('link', { name: 'Shade and light' }).click();
	await expect(page).toHaveURL(/shade\/\?c=9a1115$/);
	await expect(page.getByRole('dialog')).toBeHidden();
	await page.getByRole('button', { name: '#9a1115: details' }).click();
	await expect(page.getByRole('dialog').getByRole('heading', { name: '#9a1115' })).toBeVisible();
});

test.describe('without the catalogue', () => {
	test.use({ serviceWorkers: 'block' });

	test('still shows the colours', async ({ page }) => {
		await page.route('**/catalogue.json', (route) => route.abort());
		await page.goto('./shade/?c=9a1115');
		await expect(steps(page)).toHaveCount(5);
		await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible();
	});
});
