import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
	testDir: 'tests/e2e',
	fullyParallel: true,
	use: {
		baseURL: 'http://localhost:4173/tintea/',
		locale: 'en-US',
		contextOptions: { reducedMotion: 'reduce' }
	},
	webServer: {
		command: 'npm run build && npm run preview -- --strictPort',
		url: 'http://localhost:4173/tintea/'
	},
	projects: [
		{ name: 'mobile', use: { ...devices['Pixel 7'] } },
		{
			name: 'desktop',
			use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } }
		}
	]
});
