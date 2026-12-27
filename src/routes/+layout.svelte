<script lang="ts">
	import './layout.css';
	import { asset } from '$app/paths';
	import { ModeWatcher } from 'mode-watcher';
	import { onMount } from 'svelte';
	import { catalogue } from '#lib/catalogue/catalogue.svelte.js';
	import AppNav from '#lib/components/AppNav.svelte';
	import ColourSheet from '#lib/components/ColourSheet.svelte';
	import UpdatePrompt from '#lib/components/UpdatePrompt.svelte';
	import { inventory } from '#lib/inventory/inventory.svelte.js';
	import { m } from '#lib/paraglide/messages.js';
	import { language } from '#lib/preferences/language.svelte.js';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	$effect.pre(() => {
		document.documentElement.lang = language.current;
	});
	onMount(() => {
		void catalogue.load();
		void inventory.load();
	});

	function refreshInventory() {
		if (document.visibilityState === 'visible') void inventory.load();
	}
</script>

<svelte:document onvisibilitychange={refreshInventory} />

<svelte:head>
	<link rel="icon" href={asset('favicon.svg')} type="image/svg+xml" />
	<link rel="apple-touch-icon" href={asset('apple-touch-icon-180x180.png')} />
	<meta name="description" content={m.app_tagline()} />
</svelte:head>

<ModeWatcher />

{#key language.current}
	<a
		href="#main"
		class="fixed top-2 left-2 z-30 flex min-h-11 -translate-y-20 items-center rounded-lg bg-primary px-4 text-primary-foreground focus:translate-y-0"
	>
		{m.skip_to_content()}
	</a>

	<div class="lg:grid lg:grid-cols-[14rem_minmax(0,1fr)]">
		<AppNav />
		<main
			id="main"
			tabindex="-1"
			class="mx-auto w-full max-w-6xl px-4 pt-6 pb-28 outline-none sm:px-6 lg:px-10 lg:py-10"
		>
			{@render children()}
		</main>
	</div>

	<ColourSheet />
	<UpdatePrompt />
{/key}
