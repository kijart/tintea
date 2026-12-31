import { expect, test } from '@playwright/test';

type Manifest = { start_url: string; scope: string; icons: { src: string }[] };

test('links a manifest that allows installing the app', async ({ page, request, baseURL }) => {
	for (const path of ['./', './combine/?c=2f6fde']) {
		await page.goto(path);
		const url = await page
			.locator('link[rel="manifest"]')
			.evaluate((link: HTMLLinkElement) => link.href);
		const manifest = (await (await request.get(url)).json()) as Manifest;
		expect(new URL(manifest.start_url, url).href).toBe(baseURL);
		expect(new URL(manifest.scope, url).href).toBe(baseURL);
		for (const { src } of manifest.icons) {
			const icon = await request.get(new URL(src, url).href);
			expect(icon.headers()['content-type']).toBe('image/png');
		}
	}
});
