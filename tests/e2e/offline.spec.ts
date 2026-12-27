import { expect, test } from '@playwright/test';

test('works offline, including colour links', async ({ page, context }) => {
	await page.goto('./');
	await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
	await expect
		.poll(() =>
			page.evaluate(async () =>
				Boolean(await caches.match('/tintea/catalogue.json', { ignoreSearch: true }))
			)
		)
		.toBe(true);
	await context.setOffline(true);
	await page.goto('./combine/?c=e02020&h=triad');
	await expect(page.getByText('#e02020').first()).toBeVisible();
	await expect(
		page.getByRole('list', { name: 'Closest paints' }).getByRole('listitem').first()
	).toBeVisible();
	for (const [path, hex] of [
		['./transition/?a=c0282d&b=2e8b57&n=3', '#2e8b57'],
		['./shade/?c=9a1115', '#9a1115']
	]) {
		await page.goto(path);
		await expect(page.getByRole('heading', { level: 3, name: hex })).toBeVisible();
		await expect(
			page.getByRole('list', { name: 'Closest paints' }).getByRole('listitem').first()
		).toBeVisible();
	}
	await page.goto('./settings/');
	await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toBeVisible();
});

test('makes no third-party requests', async ({ page }) => {
	const origins = new Set<string>();
	page.on('request', (request) => {
		if (request.url().startsWith('http')) origins.add(new URL(request.url()).origin);
	});
	for (const path of ['./', './combine/?c=2f6fde', './transition/', './shade/', './settings/']) {
		await page.goto(path);
		await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
	}
	expect([...origins]).toEqual(['http://localhost:4173']);
});

test('keeps paints added offline', async ({ page, context }) => {
	await page.goto('./');
	await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
	await context.setOffline(true);
	await page.goto('./paints/?view=catalogue');
	await page.getByRole('searchbox', { name: 'Search paints' }).fill('70.957');
	await page.getByRole('checkbox', { name: /^Flat Red/ }).check();
	await page.getByRole('link', { name: 'Mine' }).click();
	await expect(page.getByText('Paints: 1')).toBeVisible();
	await page.reload();
	await expect(page.getByRole('checkbox', { name: /^Flat Red/ })).toBeChecked();
});
