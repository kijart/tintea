import { expect, test } from '@playwright/test';

test('follows the browser language', async ({ browser }) => {
	for (const [locale, lang] of [
		['es-ES', 'es'],
		['en-GB', 'en'],
		['fr-FR', 'en']
	]) {
		const context = await browser.newContext({ locale });
		const page = await context.newPage();
		await page.goto('./');
		await expect(page.locator('html')).toHaveAttribute('lang', lang);
		await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
		await context.close();
	}
});
