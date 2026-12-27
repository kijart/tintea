import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config';

const background = '#1E1B2E';

export default defineConfig({
	preset: {
		...minimal2023Preset,
		transparent: { ...minimal2023Preset.transparent, padding: 0, favicons: [] },
		maskable: { ...minimal2023Preset.maskable, padding: 0.1, resizeOptions: { background } },
		apple: { ...minimal2023Preset.apple, padding: 0.1, resizeOptions: { background } }
	},
	images: ['static/icon.svg']
});
