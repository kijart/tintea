<script lang="ts">
	import type { IndexedPaint } from '#lib/catalogue/expand.js';
	import { inventory } from '#lib/inventory/inventory.svelte.js';
	import { m } from '#lib/paraglide/messages.js';
	import PaintRow from './PaintRow.svelte';

	let { name, paints }: { name: string; paints: IndexedPaint[] } = $props();

	let open = $state(false);
	const owned = $derived(paints.filter(({ id }) => inventory.owned.has(id)).length);
</script>

<details bind:open class="rounded-xl border">
	<summary
		class="flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-xl px-4 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring"
	>
		<span class="font-medium">{name}</span>
		<span class="shrink-0 text-sm text-muted-foreground">
			{m.range_owned({ owned, total: paints.length })}
		</span>
	</summary>
	{#if open}
		<ul class="grid gap-1 p-2 lg:grid-cols-2">
			{#each paints as paint (paint.id)}
				<PaintRow {paint} />
			{/each}
		</ul>
	{/if}
</details>
