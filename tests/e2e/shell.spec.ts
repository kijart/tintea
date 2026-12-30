import { expect, test } from '@playwright/test';
import packageJson from '../../package.json' with { type: 'json' };
import { expectAccessible } from './accessibility';

test('navigates between sections and marks the current one', async ({ page }) => {
	await page.goto('./');
	const nav = page.getByRole('navigation');
	await expect(nav.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
	for (const name of ['Combine', 'My paints', 'Settings']) {
		await nav.getByRole('link', { name }).click();
		await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
		await expect(nav.locator('[aria-current="page"]')).toHaveText(name);
	}
});

test('lists every tool on large screens, and four sections on phones', async ({ page }) => {
	const links = page.getByRole('navigation').getByRole('link');
	await page.setViewportSize({ width: 1280, height: 800 });
	await page.goto('./transition/');
	await expect(links.filter({ hasText: 'Transition' })).toHaveAttribute('aria-current', 'page');
	await page.setViewportSize({ width: 375, height: 800 });
	await expect(links).toHaveText(['Home', 'Combine', 'My paints', 'Settings']);
});

test('shows the logo once, in the side rail or in the title of Home', async ({ page }) => {
	const logo = page.locator('img[src$="favicon.svg"]').filter({ visible: true });
	const loaded = () => logo.evaluate((image: HTMLImageElement) => image.naturalWidth > 0);
	await page.setViewportSize({ width: 1280, height: 800 });
	await page.goto('./');
	await expect(page.getByRole('navigation').locator(logo)).toHaveCount(1);
	await expect(logo).toHaveCount(1);
	await expect.poll(loaded).toBe(true);
	await page.setViewportSize({ width: 375, height: 800 });
	await expect(page.getByRole('heading', { level: 1, name: 'Tintea' }).locator(logo)).toHaveCount(
		1
	);
	await expect(logo).toHaveCount(1);
	await expect.poll(loaded).toBe(true);
});

test('keeps the chosen language after a reload', async ({ page }) => {
	await page.goto('./settings/');
	await page.getByRole('radio', { name: 'Español' }).check();
	await expect(page.locator('html')).toHaveAttribute('lang', 'es');
	await expect(page.getByRole('heading', { level: 1, name: 'Ajustes' })).toBeVisible();
	await page.reload();
	await expect(page.getByRole('radio', { name: 'Español' })).toBeChecked();
	await expect(page.locator('html')).toHaveAttribute('lang', 'es');
});

test('keeps the chosen theme after a reload', async ({ page }) => {
	await page.emulateMedia({ colorScheme: 'light' });
	await page.goto('./settings/');
	await expect(page.getByRole('radio', { name: 'System' })).toBeChecked();
	await page.getByRole('radio', { name: 'Dark' }).check();
	await expect(page.locator('html')).toHaveClass(/dark/);
	await page.reload();
	await expect(page.locator('html')).toHaveClass(/dark/);
	await expect(page.getByRole('radio', { name: 'Dark' })).toBeChecked();
});

test('shows the version, linked to its release notes', async ({ page }) => {
	await page.goto('./settings/');
	await expect(page.getByRole('link', { name: `Version ${packageJson.version}` })).toHaveAttribute(
		'href',
		`https://github.com/kijart/tintea/releases/tag/${packageJson.version}`
	);
});

test('opens the links of About in a new tab, and says so', async ({ page }) => {
	await page.goto('./settings/');
	const links = page.getByRole('region', { name: 'About' }).getByRole('link');
	await expect(links).toHaveCount(3);
	for (const link of await links.all()) {
		await expect(link).toHaveAttribute('target', '_blank');
		await expect(link).toHaveAccessibleName(/\(opens in a new tab\)$/);
	}
});

test('lets keyboard users skip the navigation', async ({ page }) => {
	await page.goto('./');
	await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
	await page.keyboard.press('Tab');
	await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page.getByRole('main')).toBeFocused();
});

for (const path of ['./', './combine/', './paints/', './settings/']) {
	test(`${path} has no accessibility violations`, async ({ page }) => {
		await page.goto(path);
		await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
		await expectAccessible(page);
	});
}
