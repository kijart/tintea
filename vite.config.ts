import { paraglideVitePlugin } from '@inlang/paraglide-js';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';
import adapter from '@sveltejs/adapter-static';
import { withPwa } from '@vite-pwa/sveltekit';
import packageJson from './package.json' with { type: 'json' };

// Path the site is served from, without a trailing slash. Empty for the root of a domain.
const base = (process.env.BASE_PATH ?? '') as '' | `/${string}`;

export default defineConfig({
	define: { __APP_VERSION__: JSON.stringify(packageJson.version) },
	plugins: [
		tailwindcss(),
		withPwa(
			{
				compilerOptions: {
					// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
					runes: ({ filename }) =>
						filename.split(/[/\\]/).includes('node_modules') ? undefined : true
				},
				adapter: adapter({ fallback: '404.html' }),
				// Relative paths break pages served from another page's cached shell.
				paths: { base, relative: false }
			},
			{
				registerType: 'prompt',
				manifest: {
					name: 'Tintea',
					short_name: 'Tintea',
					start_url: `${base}/`,
					scope: `${base}/`,
					display: 'standalone',
					theme_color: '#1E1B2E',
					background_color: '#1E1B2E',
					icons: [
						{ src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
						{ src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
						{ src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
						{
							src: 'maskable-icon-512x512.png',
							sizes: '512x512',
							type: 'image/png',
							purpose: 'maskable'
						}
					]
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
					include: ['{src,scripts}/**/*.test.ts'],
					exclude: ['src/**/*.svelte.{test,spec}.{js,ts}']
				}
			}
		]
	}
});
