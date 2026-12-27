<script lang="ts">
	import { resolve } from '$app/paths';
	import { inventory } from '#lib/inventory/inventory.svelte.js';
	import { cataloguePath } from '#lib/paints.js';
	import { m } from '#lib/paraglide/messages.js';
	import { onlyMine } from '#lib/preferences/only-mine.svelte.js';
	import { Button } from './ui/button/index.js';
</script>

<div>
	<label class="flex min-h-11 cursor-pointer items-center gap-3">
		<input
			type="checkbox"
			role="switch"
			checked={onlyMine.on}
			onchange={() => onlyMine.toggle()}
			class="relative h-6 w-10 shrink-0 cursor-pointer appearance-none rounded-full bg-muted-foreground transition-colors outline-none before:absolute before:top-1 before:left-1 before:size-4 before:rounded-full before:bg-background before:transition-transform checked:bg-foreground checked:before:translate-x-4 focus-visible:ring-3 focus-visible:ring-ring"
		/>
		<span class="font-medium">{m.only_mine()}</span>
	</label>
	{#if onlyMine.on && inventory.status !== 'loading' && inventory.owned.size === 0}
		<div class="mt-2 space-y-3 rounded-lg border p-4 text-sm">
			<p>{m.only_mine_empty()}</p>
			<Button variant="outline" href={resolve(cataloguePath())}>{m.paints_add()}</Button>
		</div>
	{/if}
</div>
