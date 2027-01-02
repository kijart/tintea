import { expect, test, type Page } from '@playwright/test';
import { expectAccessible } from './accessibility';
import { FLAT_RED, MEPHISTON_RED, ownPaints } from './owned';

const CLEAN = './transition/?a=f2b632&b=2f6fde';
const MUDDY = './transition/?a=c0282d&b=2e8b57';
const result = (page: Page) => page.getByRole('region', { name: 'Result' });
const steps = (page: Page) => result(page).getByRole('heading', { level: 3 });
const warning = (page: Page) => page.getByText('The middle turns muddy');
const paints = (page: Page) =>
	result(page).getByRole('list', { name: 'Closest paints' }).getByRole('listitem');

test('mixes two colours in steps, and remembers how many', async ({ page }) => {
	await page.goto(CLEAN);
	await expect(steps(page)).toHaveCount(5);
	await expect(steps(page).first()).toHaveText('#f2b632');
	await expect(steps(page).last()).toHaveText('#2f6fde');
	await expect(result(page).getByText('75% / 25%')).toBeVisible();
	await expect(paints(page).first()).toBeVisible();
	await expect(warning(page)).toBeHidden();

	await page.getByRole('slider', { name: 'Steps' }).fill('7');
	await expect(steps(page)).toHaveCount(7);
	await page.reload();
	await expect(steps(page)).toHaveCount(7);
	await expect(page.getByRole('slider', { name: 'Steps' })).toHaveValue('7');
});

test('starts empty, and takes both colours', async ({ page }) => {
	await page.goto('./');
	await page.getByRole('main').getByRole('link', { name: 'Transition' }).click();
	await expect(page.getByText('Pick two colours to start')).toBeVisible();
	for (const [label, hex] of [
		['From', '#f2b632'],
		['To', '#2f6fde']
	]) {
		await page.getByRole('combobox', { name: label }).fill(hex);
		await page.getByRole('option', { name: hex }).click();
	}
	await expect(steps(page)).toHaveCount(5);
	await page.getByRole('button', { name: 'Swap' }).click();
	await expect(steps(page).first()).toHaveText('#2f6fde');
	await expect(steps(page).last()).toHaveText('#f2b632');
});

test('warns about a muddy middle and goes through a bridge', async ({ page }) => {
	await page.goto(MUDDY);
	await expect(warning(page)).toBeVisible();
	await page.getByRole('button', { name: 'Use as a bridge' }).click();
	await expect(page).toHaveURL(/via=[0-9a-f]{6}/);
	await expect(steps(page)).toHaveCount(10);
	await expect(warning(page)).toBeHidden();
	await expect(result(page).getByRole('heading', { level: 2 })).toBeFocused();
	await expect(steps(page).nth(4)).toHaveText((await steps(page).nth(5).textContent())!);
	await expectAccessible(page);

	await page.goBack();
	await expect(warning(page)).toBeVisible();
	await expect(steps(page)).toHaveCount(5);
	await page.goForward();
	await page.getByRole('button', { name: 'Remove the bridge' }).click();
	await expect(steps(page)).toHaveCount(5);
	await expect(page).not.toHaveURL(/via=/);
});

test('changing an end removes the bridge, and changing the steps keeps it', async ({ page }) => {
	await page.goto(`${MUDDY}&via=957a45`);
	await expect(steps(page)).toHaveCount(10);
	await page.getByRole('slider', { name: 'Steps' }).fill('3');
	await expect(steps(page)).toHaveCount(6);
	await page.getByRole('combobox', { name: 'To' }).fill('#f2c832');
	await page.getByRole('option', { name: '#f2c832' }).click();
	await expect(steps(page)).toHaveCount(3);
	await expect(page).not.toHaveURL(/via=/);
});

test('limits paints and the bridge to owned ones', async ({ page }) => {
	await ownPaints(page, [MEPHISTON_RED, FLAT_RED]);
	await page.goto(MUDDY);
	await page.getByRole('switch', { name: 'Only my paints' }).check();
	await expect(warning(page)).toBeVisible();
	await expect(page.getByText('None of the paints considered would avoid it.')).toBeVisible();
	await expect(page.getByRole('button', { name: 'Use as a bridge' })).toBeHidden();
	await expect(result(page).getByText('No close paint').first()).toBeVisible();
	for (const text of await paints(page).allTextContents()) {
		expect(text).toMatch(/Mephiston Red|Flat Red/);
	}
});

test('names the paint of the bridge', async ({ page }) => {
	await page.goto(`${MUDDY}&via=957a45`);
	await expect(result(page).getByText('Through Dark Yellow')).toBeVisible();
	await expect(result(page).getByText('Vallejo · Model Air · 71.025').first()).toBeVisible();
	await page.goto(`${MUDDY}&via=957a46`);
	await expect(paints(page).first()).toBeVisible();
	await expect(result(page).getByText('Through #957a46')).toBeVisible();
});

test('sets a bridge that is not owned aside while only owned paints are used', async ({ page }) => {
	await ownPaints(page, [MEPHISTON_RED]);
	await page.goto(`${MUDDY}&via=957a45`);
	await expect(steps(page)).toHaveCount(10);
	const onlyMine = page.getByRole('switch', { name: 'Only my paints' });
	await onlyMine.check();
	await expect(steps(page)).toHaveCount(5);
	await expect(warning(page)).toBeVisible();
	await onlyMine.uncheck();
	await expect(steps(page)).toHaveCount(10);
});

test('keeps an owned bridge while only owned paints are used', async ({ page }) => {
	await ownPaints(page, [MEPHISTON_RED, 'vallejo/model-air/71-025/dark-yellow']);
	await page.goto(`${MUDDY}&via=957a45`);
	await page.getByRole('switch', { name: 'Only my paints' }).check();
	await expect(result(page).getByText('No close paint').first()).toBeVisible();
	await expect(result(page).getByText('Through Dark Yellow')).toBeVisible();
	await expect(steps(page)).toHaveCount(10);
});

test('only shows a paint for a step when it is close', async ({ page }) => {
	await page.goto(CLEAN);
	await expect(paints(page).first()).toBeVisible();
	await expect(result(page).getByText('Approximate', { exact: true })).toHaveCount(0);
});

for (const [query, count] of [
	['', 0],
	['?a=c0282d', 0],
	['?a=c0282d&b=zzz&n=99', 0],
	['?a=c0282d&b=2e8b57&n=99&via=zzz', 5],
	['?a=c0282d&b=2e8b57&n=4.5', 5],
	['?a=c0282d&b=c0282d', 5],
	['?a=000000&b=ffffff', 5]
] as const) {
	test(`copes with "${query}"`, async ({ page }) => {
		await page.goto(`./transition/${query}`);
		await expect(page.getByRole('heading', { level: 1, name: 'Transition' })).toBeVisible();
		await expect(steps(page)).toHaveCount(count);
		if (count === 0) await expect(page.getByText('Pick two colours to start')).toBeVisible();
		if (query.startsWith('?a=c0282d'))
			await expect(page.getByLabel('From: colour picker')).toHaveValue('#c0282d');
		if (!query.includes('b=2e8b57')) await expect(warning(page)).toBeHidden();
	});
}

test('starts from the colour sheet, and opens it from a step', async ({ page }) => {
	await page.goto('./combine/?c=c0282d');
	await page.getByRole('button', { name: '#c0282d: details' }).click();
	await page.getByRole('dialog').getByRole('link', { name: 'Start a transition' }).click();
	await expect(page).toHaveURL(/transition\/\?a=c0282d$/);
	await page.goto(CLEAN);
	await page.getByRole('button', { name: '#f2b632: details' }).click();
	await expect(page.getByRole('dialog').getByRole('heading', { name: '#f2b632' })).toBeVisible();
});

test('has no accessibility violations', async ({ page }) => {
	await page.goto('./transition/');
	await expect(page.getByText('Pick two colours to start')).toBeVisible();
	await expectAccessible(page);
	await page.goto(MUDDY);
	await expect(page.getByRole('button', { name: 'Use as a bridge' })).toBeVisible();
	await expectAccessible(page);
});

test.describe('without the catalogue', () => {
	test.use({ serviceWorkers: 'block' });

	test('still mixes and warns', async ({ page }) => {
		await page.route('**/catalogue.json', (route) => route.abort());
		await page.goto(MUDDY);
		await expect(steps(page)).toHaveCount(5);
		await expect(warning(page)).toBeVisible();
		await page.unroute('**/catalogue.json');
		await page.getByRole('button', { name: 'Try again' }).click();
		await expect(page.getByRole('button', { name: 'Use as a bridge' })).toBeVisible();
	});
});
