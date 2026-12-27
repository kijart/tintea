<script lang="ts">
	import { useRegisterSW } from 'virtual:pwa-register/svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import { m } from '#lib/paraglide/messages.js';

	const { needRefresh, updateServiceWorker } = useRegisterSW();
</script>

<div role="status" class="fixed inset-x-4 bottom-20 z-20 lg:right-4 lg:bottom-4 lg:left-auto">
	{#if $needRefresh}
		<div class="flex flex-wrap items-center gap-2 rounded-xl border bg-popover p-3 pl-4 shadow-lg">
			<p class="mr-auto text-sm">{m.update_available()}</p>
			<Button variant="ghost" onclick={() => ($needRefresh = false)}>{m.dismiss()}</Button>
			<Button onclick={() => updateServiceWorker()}>{m.update_action()}</Button>
		</div>
	{/if}
</div>
