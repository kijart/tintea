<script lang="ts">
	import { resolve } from '$app/paths';
	import { inventory } from '#lib/inventory/inventory.svelte.js';
	import { cataloguePath } from '#lib/paints.js';
	import { m } from '#lib/paraglide/messages.js';
	import { onlyMine } from '#lib/preferences/only-mine.svelte.js';
	import Switch from './Switch.svelte';
	import { Button } from './ui/button/index.js';
</script>

<div>
	<Switch label={m.only_mine()} checked={onlyMine.on} onchange={() => onlyMine.toggle()} />
	{#if onlyMine.on && inventory.status !== 'loading' && inventory.owned.size === 0}
		<div class="mt-2 space-y-3 rounded-lg border p-4 text-sm">
			<p>{m.only_mine_empty()}</p>
			<Button variant="outline" href={resolve(cataloguePath())}>{m.paints_add()}</Button>
		</div>
	{/if}
</div>
