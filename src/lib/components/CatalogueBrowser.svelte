<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { catalogue } from '#lib/catalogue/catalogue.svelte.js';
	import { groupBy } from '#lib/catalogue/group.js';
	import { searchPaints } from '#lib/catalogue/search.js';
	import { cataloguePath } from '#lib/paints.js';
	import { m } from '#lib/paraglide/messages.js';
	import PaintRange from './PaintRange.svelte';
	import PaintRow from './PaintRow.svelte';
	import SearchField from './SearchField.svelte';

	/** Rows shown for a search: enough to choose from, and quick to draw. */
	const LIMIT = 100;

	let { brand }: { brand: string | null } = $props();

	let query = $state('');
	const known = $derived(catalogue.brands.find((name) => name === brand) ?? '');
	const available = $derived(
		known ? catalogue.paints.filter((paint) => paint.brand === known) : catalogue.paints
	);
	const found = $derived(searchPaints(query, available, LIMIT));
	const ranges = $derived(groupBy(available, ({ set }) => set));
</script>

{#if catalogue.status === 'ready'}
	<div class="space-y-6">
		<div class="grid gap-4 sm:grid-cols-2">
			<SearchField label={m.paints_search()} bind:value={query} />
			<label class="block">
				<span class="mb-2 block font-medium">{m.brand()}</span>
				<select
					value={known}
					onchange={(event) =>
						void goto(resolve(cataloguePath(event.currentTarget.value)), { reset: false })}
					class="h-11 w-full rounded-lg border border-input bg-background px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
				>
					<option value="">{m.brand_choose()}</option>
					{#each catalogue.brands as name (name)}
						<option value={name}>{name}</option>
					{/each}
				</select>
			</label>
		</div>

		{#if query.trim()}
			{#if found.length}
				<ul class="grid gap-1 lg:grid-cols-2">
					{#each found as paint (paint.id)}
						<PaintRow {paint} />
					{/each}
				</ul>
				{#if found.length === LIMIT}
					<p class="text-sm text-muted-foreground">{m.paints_search_limited({ count: LIMIT })}</p>
				{/if}
			{:else}
				<p class="text-muted-foreground">{m.colour_input_no_results()}</p>
			{/if}
		{:else if known}
			<div class="space-y-2">
				{#each ranges as [name, paints] (`${known}/${name}`)}
					<PaintRange name={name || known} {paints} />
				{/each}
			</div>
		{:else}
			<p class="text-muted-foreground">{m.catalogue_hint()}</p>
		{/if}
	</div>
{:else if catalogue.status !== 'error'}
	<p class="text-muted-foreground">{m.paints_loading()}</p>
{/if}
