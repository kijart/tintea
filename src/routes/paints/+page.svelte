<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import CatalogueBrowser from '#lib/components/CatalogueBrowser.svelte';
	import CatalogueError from '#lib/components/CatalogueError.svelte';
	import OwnedPaints from '#lib/components/OwnedPaints.svelte';
	import { inventory } from '#lib/inventory/inventory.svelte.js';
	import { cataloguePath } from '#lib/paints.js';
	import { m } from '#lib/paraglide/messages.js';

	const browsing = $derived(page.url.searchParams.get('view') === 'catalogue');
	const views = $derived([
		{ href: resolve('paints/'), label: m.paints_mine(), current: !browsing },
		{ href: resolve(cataloguePath()), label: m.paints_catalogue(), current: browsing }
	]);
</script>

<svelte:head><title>{m.nav_paints()} · Tintea</title></svelte:head>

<h1 class="text-3xl font-semibold">{m.nav_paints()}</h1>
<p class="mt-1 text-muted-foreground">{m.paints_intro()}</p>

<ul class="mt-6 grid grid-cols-2 gap-1 rounded-xl bg-muted p-1 sm:max-w-sm">
	{#each views as { href, label, current } (href)}
		<li>
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- resolved above -->
			<a
				{href}
				aria-current={current ? 'page' : undefined}
				class="flex min-h-11 items-center justify-center rounded-lg text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring aria-[current=page]:bg-background aria-[current=page]:shadow-sm"
			>
				{label}
			</a>
		</li>
	{/each}
</ul>

<div class="mt-6 space-y-6">
	<CatalogueError />
	{#if inventory.status === 'unsaved'}
		<p role="alert" class="rounded-lg border p-4 text-sm">{m.paints_unsaved()}</p>
	{/if}
	{#if browsing}
		<CatalogueBrowser brand={page.url.searchParams.get('brand')} />
	{:else}
		<OwnedPaints />
	{/if}
</div>
