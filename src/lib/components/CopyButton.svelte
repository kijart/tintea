<script lang="ts">
	import Copy from '@lucide/svelte/icons/copy';
	import { Button } from '#lib/components/ui/button/index.js';
	import { m } from '#lib/paraglide/messages.js';

	let { text }: { text: string } = $props();
	let result = $state<'idle' | 'copied' | 'failed'>('idle');

	async function copy() {
		try {
			await navigator.clipboard.writeText(text);
			result = 'copied';
		} catch {
			result = 'failed';
		}
	}
</script>

<div class="flex items-center gap-3">
	<Button variant="outline" onclick={copy}><Copy aria-hidden="true" />{m.copy()}</Button>
	<p role="status" class="text-sm text-muted-foreground">
		{#if result === 'copied'}{m.copy_done()}{:else if result === 'failed'}{m.copy_failed()}{/if}
	</p>
</div>
