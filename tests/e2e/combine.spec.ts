import { expect, test, type Page } from '@playwright/test';
import { expectAccessible } from './accessibility';

const results = (page: Page) => page.getByRole('region', { name: 'Result' });
const paints = (page: Page) =>
	page.getByRole('list', { name: 'Closest paints' }).getByRole('listitem');

test('shows a triad for a shared link', async ({ page }) => {
	await page.goto('./combine/?c=e02020&h=triad');
	await expect(page.getByRole('radio', { name: 'Triad' })).toBeChecked();
	const colours = results(page).getByRole('heading', { level: 3 });
	await expect(colours).toHaveCount(3);
	await expect(colours.first()).toHaveText('#e02020');
	await expect(paints(page).first()).toBeVisible();
});

test('opposes red with a green by default', async ({ page }) => {
	await page.goto('./combine/?c=e02020');
	await expect(page.getByRole('radio', { name: 'Complementary', exact: true })).toBeChecked();
	await expect(results(page).getByRole('heading', { level: 3 })).toHaveText(['#e02020', '#009800']);
});

for (const query of ['', '?c=', '?c=zzz', '?h=triad']) {
	test(`shows the empty state for "${query}"`, async ({ page }) => {
		await page.goto(`./combine/${query}`);
		await expect(page.getByText('Pick a colour to start')).toBeVisible();
		await expect(results(page)).toHaveCount(0);
	});
}

test('explains neutral colours', async ({ page }) => {
	await page.goto('./combine/?c=808080&h=triad');
	await expect(page.getByText('Neutral colours go with almost anything')).toBeVisible();
	await expect(results(page).getByRole('heading', { level: 3 })).toHaveCount(5);
});

test('changes harmony without adding history entries', async ({ page }) => {
	await page.goto('./');
	await page.goto('./combine/?c=e02020');
	await page.getByRole('radio', { name: 'Tetrad' }).check();
	await expect(page).toHaveURL(/c=e02020&h=tetrad/);
	await expect(results(page).getByRole('heading', { level: 3 })).toHaveCount(4);
	await page.goBack();
	await expect(page).toHaveURL(/\/tintea\/$/);
});

test('finds a paint by name with the keyboard', async ({ page }) => {
	await page.goto('./combine/');
	await page.getByRole('combobox', { name: 'Paint or hex code' }).fill('mephiston red');
	await expect(page.getByRole('option').first()).toContainText('Mephiston Red');
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(/c=[0-9a-f]{6}/);
	await expect(results(page)).toBeVisible();
});

test('selects the same paint again after another colour', async ({ page }) => {
	await page.goto('./combine/');
	const search = page.getByRole('combobox', { name: 'Paint or hex code' });
	const choose = async () => {
		await search.fill('mephiston red');
		await page.getByRole('option').first().click();
	};
	await choose();
	await expect(page).toHaveURL(/c=[0-9a-f]{6}/);
	const chosen = page.url();

	await page.getByLabel('Colour picker').fill('#00aa00');
	await page.getByLabel('Colour picker').dispatchEvent('change');
	await expect(page).toHaveURL(/c=00aa00/);
	await expect(search).toHaveValue('');

	await choose();
	await expect(page).toHaveURL(chosen);
});

test('accepts a typed hex code', async ({ page }) => {
	await page.goto('./combine/');
	await page.getByRole('combobox', { name: 'Paint or hex code' }).fill('#2F6FDE');
	await page.getByRole('option', { name: '#2f6fde' }).click();
	await expect(page).toHaveURL(/c=2f6fde/);
});

test('accepts a colour from the native picker', async ({ page }) => {
	await page.goto('./combine/');
	await page.getByLabel('Colour picker').fill('#2f6fde');
	await page.getByLabel('Colour picker').dispatchEvent('change');
	await expect(page).toHaveURL(/c=2f6fde/);
});

test('limits results to the chosen brands and remembers them', async ({ page }) => {
	await page.goto('./combine/?c=e02020&h=tetrad');
	await page.getByRole('button', { name: 'Brands: all' }).click();
	await page.getByRole('checkbox', { name: 'Vallejo' }).check();
	await page.keyboard.press('Escape');
	for (const reload of [false, true]) {
		if (reload) await page.reload();
		await expect(page.getByRole('button', { name: 'Brands: 1' })).toBeVisible();
		await expect(paints(page).first()).toBeVisible();
		const texts = await paints(page).allTextContents();
		expect(texts.filter((text) => !text.includes('Vallejo'))).toEqual([]);
	}
});

test('says when the chosen brand has no close paint', async ({ page }) => {
	await page.addInitScript(() => localStorage.setItem('tintea:brands', '["Turbo Dork"]'));
	await page.goto('./combine/?c=00ff00');
	await expect(results(page).getByText('No close paint').first()).toBeVisible();
	await expect(results(page).getByRole('heading', { level: 3 }).first()).toHaveText('#00ff00');
});

test('has no accessibility violations with results', async ({ page }) => {
	await page.goto('./combine/?c=2f6fde&h=triad');
	await expect(paints(page).first()).toBeVisible();
	await expectAccessible(page);
	await page.getByRole('button', { name: /Brands/ }).click();
	await expect(page.getByRole('checkbox', { name: 'Vallejo' })).toBeVisible();
	await expectAccessible(page);
});

test.describe('without the catalogue', () => {
	test.use({ serviceWorkers: 'block' });

	test('keeps ideal colours and offers a retry', async ({ page }) => {
		await page.route('**/catalogue.json', (route) => route.abort());
		await page.goto('./combine/?c=e02020');
		await expect(results(page).getByRole('heading', { level: 3 })).toHaveCount(2);
		await page.unroute('**/catalogue.json');
		await page.getByRole('button', { name: 'Try again' }).click();
		await expect(paints(page).first()).toBeVisible();
	});
});

test('shows keyboard focus on top of a result colour', async ({ page }) => {
	await page.goto('./combine/?c=2f6fde');
	const swatch = results(page)
		.getByRole('button', { name: /details$/ })
		.first();
	await expect(swatch).toBeVisible();
	const box = (await swatch.boundingBox())!;
	const leftEdge = { x: box.x + 1, y: box.y + box.height / 2, width: 4, height: 4 };
	const before = await page.screenshot({ clip: leftEdge });
	await page.getByRole('button', { name: 'View in greys' }).focus();
	await page.keyboard.press('Tab');
	await expect(swatch).toBeFocused();
	expect((await page.screenshot({ clip: leftEdge })).equals(before)).toBe(false);
});

test.describe('search without the catalogue', () => {
	test.use({ serviceWorkers: 'block' });

	test('says that paints are unavailable', async ({ page }) => {
		await page.route('**/catalogue.json', (route) => route.abort());
		await page.goto('./combine/');
		await page.getByRole('combobox', { name: 'Paint or hex code' }).fill('red');
		await expect(page.getByRole('listbox')).toHaveText('Paints unavailable');
	});

	test('says that paints are loading', async ({ page }) => {
		let respond = () => {};
		const waiting = new Promise<void>((resolve) => (respond = resolve));
		await page.route('**/catalogue.json', async (route) => {
			await waiting;
			await route.continue();
		});
		await page.goto('./combine/');
		await page.getByRole('combobox', { name: 'Paint or hex code' }).fill('mephiston');
		await expect(page.getByRole('listbox')).toHaveText('Loading paints…');
		respond();
		await expect(page.getByRole('option').first()).toContainText('Mephiston');
	});
});
