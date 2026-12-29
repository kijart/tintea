<script lang="ts">
	import { setMode, userPrefersMode } from 'mode-watcher';
	import BackupSection from '#lib/components/BackupSection.svelte';
	import ChoiceGroup from '#lib/components/ChoiceGroup.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import type { Locale } from '#lib/paraglide/runtime.js';
	import { language } from '#lib/preferences/language.svelte.js';

	const repository = 'https://github.com/kijart/tintea';
	const link = 'inline-flex min-h-11 items-center underline underline-offset-4';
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
			<li>
				<a class={link} href="{repository}/releases/tag/{__APP_VERSION__}">
					{m.about_version({ version: __APP_VERSION__ })}
				</a>
			</li>
			<li><a class={link} href={repository}>{m.about_source()}</a></li>
			<li>
				<a class={link} href="{repository}/blob/main/THIRD_PARTY_NOTICES.md">
					{m.about_licences()}
				</a>
			</li>
		</ul>
	</section>
</div>
