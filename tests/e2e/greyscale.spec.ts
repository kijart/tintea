import { expect, test, type Page } from '@playwright/test';
import { expectAccessible } from './accessibility';

const toggle = (page: Page) => page.getByRole('switch', { name: 'Greys' });
/** Whether each large swatch, the ones that open the colour sheet, is grey. */
const greys = (page: Page) =>
	page
		.getByRole('main')
		.getByRole('button', { name: /^#.*details$/ })
		.evaluateAll((buttons) =>
			buttons.map((button) => {
				const swatch = button.querySelector('[aria-hidden=true]')!;
				const [r, g, b] = getComputedStyle(swatch).backgroundColor.match(/\d+/g)!;
				return r === g && g === b;
			})
		);

for (const [name, path] of [
	['transition', './transition/?a=c0282d&b=2e8b57&via=957a45'],
	['shade', './shade/?c=c0282d']
]) {
	test(`${name} can be viewed in greys`, async ({ page }) => {
		await page.goto(path);
		await expect(toggle(page)).not.toBeChecked();
		const count = (await greys(page)).length;
		expect(count).toBeGreaterThan(1);
		expect(await greys(page)).toEqual(Array(count).fill(false));
		const codes = await page
			.getByRole('main')
			.getByText(/^#[0-9a-f]{6}$/)
			.allTextContents();

		await toggle(page).click();
		await expect(toggle(page)).toBeChecked();
		expect(await greys(page)).toEqual(Array(count).fill(true));
		await expect(page.getByRole('main').getByText(/^#[0-9a-f]{6}$/)).toHaveText(codes);
		await expectAccessible(page);

		await toggle(page).click();
		expect(await greys(page)).toEqual(Array(count).fill(false));
	});
}

test('greys stay on in the other tool, and not after a reload', async ({ page }) => {
	await page.goto('./shade/?c=c0282d');
	await toggle(page).check();
	await page.getByRole('button', { name: '#c0282d: details' }).click();
	await page.getByRole('link', { name: 'Start a transition' }).click();
	await page.getByRole('combobox', { name: 'To' }).fill('#2e8b57');
	await page.getByRole('option', { name: '#2e8b57' }).click();
	await expect(toggle(page)).toBeChecked();
	await page.reload();
	await expect(toggle(page)).not.toBeChecked();
});

test('palettes stay in colour', async ({ page }) => {
	await page.goto('./shade/?c=c0282d');
	await toggle(page).check();
	await page.getByRole('navigation').getByRole('link', { name: 'Home' }).click();
	await page.getByRole('link', { name: 'Explore' }).waitFor();
	await expect(toggle(page)).toHaveCount(0);
	expect(await greys(page)).toContain(false);
	expect(await greys(page)).not.toContain(true);
	await page.getByRole('link', { name: 'Explore' }).click();
	await expect(page.getByRole('region', { name: 'Result' })).toBeVisible();
	await expect(toggle(page)).toHaveCount(0);
	expect(await greys(page)).toContain(false);
	expect(await greys(page)).not.toContain(true);
});
