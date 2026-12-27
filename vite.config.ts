import { paraglideVitePlugin } from '@inlang/paraglide-js';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';
import adapter from '@sveltejs/adapter-static';
import { withPwa } from '@vite-pwa/sveltekit';

export default defineConfig({
	plugins: [
		tailwindcss(),
		withPwa(
			{
				compilerOptions: {
					// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
					runes: ({ filename }) =>
						filename.split(/[/\\]/).includes('node_modules') ? undefined : true
				},
				adapter: adapter(),
				// Relative paths break pages served from another page's cached shell.
				paths: { base: '/tintea', relative: false }
			},
			{
				registerType: 'prompt',
				manifest: {
					name: 'Tintea',
					short_name: 'Tintea',
					start_url: '/tintea/',
					scope: '/tintea/',
					display: 'standalone',
					theme_color: '#1E1B2E',
					background_color: '#1E1B2E'
				},
				generateSW: {
					globPatterns: [
						'client/**/*.{js,css,ico,png,svg,webmanifest,woff2,json}',
						'prerendered/**/*.html'
					],
					// Colour links carry query strings and must match the precached page.
					ignoreURLParametersMatching: [/.*/]
				},
				kit: { trailingSlash: 'always' }
			}
		),
		paraglideVitePlugin({
			project: './project.inlang',
			outdir: './src/lib/paraglide',
			strategy: ['localStorage', 'preferredLanguage', 'baseLocale'],
			emitTsDeclarations: true
		})
	],
	test: {
		expect: { requireAssertions: true },
		projects: [
			{
				extends: './vite.config.ts',
				test: {
					name: 'server',
					environment: 'node',
					include: ['src/**/*.{test,spec}.{js,ts}'],
					exclude: ['src/**/*.svelte.{test,spec}.{js,ts}']
				}
			}
		]
	}
});
