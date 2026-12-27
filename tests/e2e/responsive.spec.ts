import { expect, test } from '@playwright/test';

const paths = ['./', './combine/', './combine/?c=2f6fde&h=tetrad', './settings/'];

for (const width of [320, 375, 768, 1024, 1440]) {
	test(`fits and is easy to touch at ${width} px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 800 });
		for (const path of paths) {
			await page.goto(path);
			await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
			if (path.includes('?')) {
				await expect(page.getByRole('list', { name: 'Closest paints' }).first()).toBeVisible();
			}
			const problems = await page.evaluate(() => {
				const small = [
					...document.querySelectorAll('a, button, label:has(input), input[type=color]')
				]
					.filter((element) => element.getBoundingClientRect().height < 44)
					.map((element) => element.outerHTML.slice(0, 120));
				const overflow = document.documentElement.scrollWidth - window.innerWidth;
				return { small, overflow: Math.max(0, overflow) };
			});
			expect(problems, path).toEqual({ small: [], overflow: 0 });
		}
	});
}
