<script lang="ts">
	import { inventory } from '#lib/inventory/inventory.svelte.js';
	import { m } from '#lib/paraglide/messages.js';
</script>

{#if inventory.status === 'unsaved'}
	<p role="alert" class="rounded-lg border p-4 text-sm">{m.paints_unsaved()}</p>
{/if}
