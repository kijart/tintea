import { expect, test, type Page } from '@playwright/test';
import { expectAccessible } from './accessibility';

const toggle = (page: Page) => page.getByRole('button', { name: 'View in greys' });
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
	['home', './'],
	['combine', './combine/?c=c0282d&h=triad'],
	['transition', './transition/?a=c0282d&b=2e8b57&via=957a45'],
	['shade', './shade/?c=c0282d']
]) {
	test(`${name} can be viewed in greys`, async ({ page }) => {
		await page.goto(path);
		await expect(toggle(page)).toHaveAttribute('aria-pressed', 'false');
		const count = (await greys(page)).length;
		expect(count).toBeGreaterThan(1);
		expect(await greys(page)).toEqual(Array(count).fill(false));
		const codes = await page
			.getByRole('main')
			.getByText(/^#[0-9a-f]{6}$/)
			.allTextContents();

		await toggle(page).click();
		await expect(toggle(page)).toHaveAttribute('aria-pressed', 'true');
		expect(await greys(page)).toEqual(Array(count).fill(true));
		await expect(page.getByRole('main').getByText(/^#[0-9a-f]{6}$/)).toHaveText(codes);
		await expectAccessible(page);

		await toggle(page).click();
		expect(await greys(page)).toEqual(Array(count).fill(false));
	});
}

test('greys stay on in other tools, and not after a reload', async ({ page }) => {
	await page.goto('./');
	await toggle(page).click();
	await page.getByRole('link', { name: 'Explore' }).click();
	await expect(toggle(page)).toHaveAttribute('aria-pressed', 'true');
	await page.reload();
	await expect(toggle(page)).toHaveAttribute('aria-pressed', 'false');
});
