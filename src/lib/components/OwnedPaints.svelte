<script lang="ts">
	import { resolve } from '$app/paths';
	import { SvelteSet } from 'svelte/reactivity';
	import { catalogue } from '#lib/catalogue/catalogue.svelte.js';
	import { groupBy } from '#lib/catalogue/group.js';
	import { searchPaints } from '#lib/catalogue/search.js';
	import { inventory } from '#lib/inventory/inventory.svelte.js';
	import { cataloguePath } from '#lib/paints.js';
	import { m } from '#lib/paraglide/messages.js';
	import { fold } from '#lib/text.js';
	import PaintRow from './PaintRow.svelte';
	import SearchField from './SearchField.svelte';
	import { Button } from './ui/button/index.js';

	let query = $state('');
	/** Paints removed meanwhile stay listed, unchecked, so that a mistake is easy to undo. */
	const seen = new SvelteSet<string>();
	$effect(() => {
		for (const id of inventory.owned) seen.add(id);
	});

	const isListed = (id: string) => inventory.owned.has(id) || seen.has(id);
	const listed = $derived(catalogue.paints.filter(({ id }) => isListed(id)));
	const found = $derived(query.trim() ? searchPaints(query, listed, Infinity) : listed);
	const known = $derived(new Set(listed.map(({ id }) => id)));
	const unavailable = $derived(
		[...new Set([...inventory.owned, ...seen])].filter((id) => !known.has(id) && matches(id)).sort()
	);

	/** Only the identifier is left of an unavailable paint. */
	function matches(id: string) {
		return fold(query)
			.split(/\s+/)
			.every((word) => id.includes(word));
	}
</script>

{#if inventory.status === 'loading' || catalogue.status === 'loading' || catalogue.status === 'idle'}
	<p class="text-muted-foreground">{m.paints_loading()}</p>
{:else if inventory.owned.size === 0 && seen.size === 0}
	<div class="space-y-4 rounded-xl border border-dashed p-8 text-center">
		<p class="font-medium">{m.paints_empty_title()}</p>
		<p class="text-sm text-muted-foreground">{m.paints_empty_hint()}</p>
		<Button href={resolve(cataloguePath())}>{m.paints_add()}</Button>
	</div>
{:else if catalogue.status === 'ready'}
	<div class="space-y-6">
		<p class="text-muted-foreground">{m.paints_count({ count: inventory.owned.size })}</p>
		<SearchField label={m.paints_search()} bind:value={query} />
		{#each groupBy(found, ({ brand }) => brand) as [brand, paints] (brand)}
			<section>
				<h2 class="mb-2 text-lg font-semibold">{brand}</h2>
				<ul class="grid gap-1 lg:grid-cols-2">
					{#each paints as paint (paint.id)}
						<PaintRow {paint} />
					{/each}
				</ul>
			</section>
		{:else}
			{#if query.trim() && unavailable.length === 0}
				<p class="text-muted-foreground">{m.colour_input_no_results()}</p>
			{/if}
		{/each}
		{#if unavailable.length}
			<section>
				<h2 class="text-lg font-semibold">{m.paints_unavailable_title()}</h2>
				<p class="mb-2 text-sm text-muted-foreground">{m.paints_unavailable_hint()}</p>
				<ul>
					{#each unavailable as id (id)}
						<li>
							<label class="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-2">
								<input
									type="checkbox"
									checked={inventory.owned.has(id)}
									onchange={(event) => void inventory.set(id, event.currentTarget.checked)}
									class="size-5 shrink-0 accent-foreground"
								/>
								<span class="min-w-0 text-sm break-words">{id}</span>
							</label>
						</li>
					{/each}
				</ul>
			</section>
		{/if}
	</div>
{/if}
