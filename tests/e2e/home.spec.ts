import { expect, test, type Page } from '@playwright/test';
import { expectAccessible } from './accessibility';

const swatches = (page: Page) =>
	page.getByRole('region', { name: 'Palette of the day' }).getByRole('button', { name: /^#/ });
const sheet = (page: Page) => page.getByRole('dialog');

test.beforeEach(async ({ page }) => {
	await page.clock.setFixedTime(new Date(2026, 11, 27, 10));
	await page.goto('./');
	await expect(swatches(page).first()).toBeVisible();
});

test('palette is stable across reloads on the same day', async ({ page }) => {
	const colours = await swatches(page).allTextContents();
	expect(colours.length).toBeGreaterThan(1);
	await page.clock.setFixedTime(new Date(2026, 11, 27, 22));
	await page.reload();
	await expect(swatches(page)).toHaveText(colours);
	await page.clock.setFixedTime(new Date(2026, 11, 28, 10));
	await page.reload();
	await expect(swatches(page).first()).not.toHaveText(colours[0]);
});

test('another shows a different palette', async ({ page }) => {
	const first = await swatches(page).first().textContent();
	await page.getByRole('button', { name: 'Another' }).click();
	const region = page.getByRole('region', { name: 'Random palette' });
	await expect(region.getByRole('button', { name: /^#/ }).first()).not.toHaveText(first!);
});

test('explore opens combine with the same colours', async ({ page }) => {
	const colours = await swatches(page).allTextContents();
	await page.getByRole('link', { name: 'Explore' }).click();
	const result = page.getByRole('region', { name: 'Result' });
	await expect(result.getByRole('heading', { level: 3 })).toHaveText(colours);
});

test('selecting a swatch opens the sheet, and Escape returns focus to it', async ({ page }) => {
	const swatch = swatches(page).nth(1);
	const hex = (await swatch.textContent())!.trim();
	await swatch.click();
	await expect(sheet(page).getByRole('heading', { name: hex })).toBeVisible();
	await expect(sheet(page).getByRole('list', { name: 'Closest paints' })).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(sheet(page)).toBeHidden();
	await expect(swatch).toBeFocused();
});

test('copies the hex code', async ({ page, context }) => {
	await context.grantPermissions(['clipboard-read', 'clipboard-write']);
	const hex = (await swatches(page).first().textContent())!.trim();
	await swatches(page).first().click();
	await sheet(page).getByRole('button', { name: 'Copy' }).click();
	await expect(sheet(page).getByText('Copied')).toBeVisible();
	expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(hex);
});

test('combine this colour navigates, and Back returns', async ({ page }) => {
	const hex = (await swatches(page).nth(1).textContent())!.trim();
	await swatches(page).nth(1).click();
	await sheet(page).getByRole('link', { name: 'Combine this colour' }).click();
	await expect(page).toHaveURL(new RegExp(`combine/\\?c=${hex.slice(1)}`));
	await expect(sheet(page)).toBeHidden();

	await page
		.getByRole('button', { name: /^#.*details/ })
		.last()
		.click();
	await expect(sheet(page)).toBeVisible();
	await page.goBack();
	await expect(swatches(page).first()).toBeVisible();
	await expect(sheet(page)).toBeHidden();
});

test('has no accessibility violations, with the sheet open or closed', async ({ page }) => {
	await expectAccessible(page);
	await swatches(page).first().click();
	await expect(sheet(page).getByRole('list', { name: 'Closest paints' })).toBeVisible();
	await expectAccessible(page);
});

test('the palette of the day changes when the app is shown on another day', async ({ page }) => {
	const showAgain = () =>
		page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
	const first = await swatches(page).allTextContents();
	await page.clock.setFixedTime(new Date(2026, 11, 28, 8));
	await showAgain();
	await expect(swatches(page).first()).not.toHaveText(first[0]);

	await page.getByRole('button', { name: 'Another' }).click();
	const random = page.getByRole('region', { name: 'Random palette' }).getByRole('listitem');
	const chosen = await random.allTextContents();
	await page.clock.setFixedTime(new Date(2026, 11, 29, 8));
	await showAgain();
	await expect(random).toHaveText(chosen);
});

test.describe('without the catalogue', () => {
	test.use({ serviceWorkers: 'block' });

	test('the colour sheet offers a retry', async ({ page }) => {
		await page.route('**/catalogue.json', (route) => route.abort());
		await page.reload();
		await swatches(page).first().click();
		await page.unroute('**/catalogue.json');
		await sheet(page).getByRole('button', { name: 'Try again' }).click();
		await expect(sheet(page).getByRole('list', { name: 'Closest paints' })).toBeVisible();
	});
});
