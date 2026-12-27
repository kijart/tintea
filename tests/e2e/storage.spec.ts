import { expect, test } from '@playwright/test';

const failures = {
	'cannot be read': () =>
		Object.defineProperty(window, 'localStorage', {
			configurable: true,
			get() {
				throw new DOMException('Blocked', 'SecurityError');
			}
		}),
	'cannot be written': () => {
		Storage.prototype.setItem = () => {
			throw new DOMException('Full', 'QuotaExceededError');
		};
	}
};

for (const [problem, breakStorage] of Object.entries(failures)) {
	test(`works for the session when storage ${problem}`, async ({ page }) => {
		await page.addInitScript(breakStorage);
		await page.goto('./combine/?c=e02020');
		await expect(page.getByRole('heading', { level: 3 }).first()).toHaveText('#e02020');

		await page.getByRole('link', { name: 'Settings' }).click();
		await page.getByRole('radio', { name: 'Dark' }).check();
		await expect(page.locator('html')).toHaveClass(/dark/);
		await page.getByRole('radio', { name: 'Español' }).check();
		await expect(page.locator('html')).toHaveAttribute('lang', 'es');

		await page.getByRole('link', { name: 'Inicio' }).click();
		await expect(page.getByRole('heading', { name: 'Paleta del día' })).toBeVisible();
		await expect(page.locator('html')).toHaveClass(/dark/);
	});
}
