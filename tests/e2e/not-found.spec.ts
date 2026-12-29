import { expect, test } from '@playwright/test';
import { expectAccessible } from './accessibility';

test('leads back to Home from an unknown address, also offline', async ({ page, context }) => {
	await page.goto('./');
	await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
	await page.reload();
	await context.setOffline(true);
	await page.goto('./nope/');
	await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
	await expectAccessible(page);
	await page.getByRole('link', { name: 'Go to Home' }).click();
	await expect(page).toHaveURL(/\/tintea\/$/);
	await expect(page.getByRole('heading', { level: 1, name: 'Tintea' })).toBeVisible();
});

test.describe('in Spanish', () => {
	test.use({ locale: 'es-ES' });

	test('explains that the page does not exist', async ({ page }) => {
		await page.goto('./');
		await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
		await page.reload();
		await page.goto('./nope/');
		await expect(
			page.getByRole('heading', { level: 1, name: 'Página no encontrada' })
		).toBeVisible();
		await expect(page.getByRole('link', { name: 'Ir a Inicio' })).toBeVisible();
	});
});

test.describe('without a service worker', () => {
	test.use({ serviceWorkers: 'block' });

	test('answers a first visit to an unknown address', async ({ page }) => {
		// GitHub Pages answers with this file. The preview server renders its own page instead.
		await page.route('**/nope/', (route) =>
			route.fulfill({ status: 404, path: 'build/404.html', contentType: 'text/html' })
		);
		await page.goto('./nope/');
		await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
	});
});
