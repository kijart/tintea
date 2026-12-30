<script lang="ts">
	import ExternalLink from '@lucide/svelte/icons/external-link';
	import { setMode, userPrefersMode } from 'mode-watcher';
	import BackupSection from '#lib/components/BackupSection.svelte';
	import ChoiceGroup from '#lib/components/ChoiceGroup.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import type { Locale } from '#lib/paraglide/runtime.js';
	import { language } from '#lib/preferences/language.svelte.js';

	const repository = 'https://github.com/kijart/tintea';
	const links = $derived([
		{
			href: `${repository}/releases/tag/${__APP_VERSION__}`,
			label: m.about_version({ version: __APP_VERSION__ })
		},
		{ href: repository, label: m.about_source() },
		{ href: `${repository}/blob/main/THIRD_PARTY_NOTICES.md`, label: m.about_licences() }
	]);
</script>

<svelte:head><title>{m.nav_settings()} · Tintea</title></svelte:head>

<h1 class="text-3xl font-semibold">{m.nav_settings()}</h1>

<div class="mt-8 max-w-prose space-y-8">
	<ChoiceGroup
		legend={m.settings_language()}
		name="language"
		value={language.current}
		options={[
			{ value: 'en', label: 'English', lang: 'en' },
			{ value: 'es', label: 'Español', lang: 'es' }
		]}
		onchange={(locale: Locale) => language.set(locale)}
	/>
	<ChoiceGroup
		legend={m.settings_theme()}
		name="theme"
		value={userPrefersMode.current}
		options={[
			{ value: 'system', label: m.theme_system() },
			{ value: 'light', label: m.theme_light() },
			{ value: 'dark', label: m.theme_dark() }
		]}
		onchange={setMode}
	/>

	<BackupSection />

	<section aria-labelledby="about" class="space-y-3">
		<h2 id="about" class="text-xl font-semibold">{m.about_title()}</h2>
		<p>{m.about_purpose()}</p>
		<p>{m.about_accuracy()}</p>
		<p>{m.about_privacy()}</p>
		<p>{m.about_brands()}</p>
		<ul class="flex flex-wrap gap-x-6">
			{#each links as { href, label } (href)}
				<li>
					<a
						{href}
						class="inline-flex min-h-11 items-center gap-1 underline underline-offset-4"
						target="_blank"
						rel="external"
					>
						{label}
						<ExternalLink class="size-4" aria-hidden="true" />
						<span class="sr-only">{m.opens_new_tab()}</span>
					</a>
				</li>
			{/each}
		</ul>
	</section>
</div>
