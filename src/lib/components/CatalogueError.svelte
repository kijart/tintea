<script lang="ts">
	import { catalogue } from '#lib/catalogue/catalogue.svelte.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { m } from '#lib/paraglide/messages.js';
</script>

<div role="alert" class="empty:hidden">
	{#if catalogue.status === 'error'}
		<div class="flex flex-wrap items-center gap-3 rounded-lg border p-3 pl-4">
			<p class="mr-auto text-sm">{m.catalogue_error()}</p>
			<Button variant="outline" onclick={() => void catalogue.load()}>{m.retry()}</Button>
		</div>
	{/if}
</div>
