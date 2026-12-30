import { defineConfig, devices } from '@playwright/test';

const url = `http://localhost:4173${process.env.BASE_PATH ?? ''}/`;

export default defineConfig({
	testDir: 'tests/e2e',
	fullyParallel: true,
	forbidOnly: Boolean(process.env.CI),
	reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
	use: {
		baseURL: url,
		locale: 'en-US',
		contextOptions: { reducedMotion: 'reduce' }
	},
	webServer: {
		command: 'npm run build && npm run preview -- --strictPort',
		url
	},
	projects: [
		{ name: 'mobile', use: { ...devices['Pixel 7'] } },
		{
			name: 'desktop',
			use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } }
		}
	]
});
