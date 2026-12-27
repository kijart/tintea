<script lang="ts">
	import Info from '@lucide/svelte/icons/info';
	import type { IndexedPaint } from '#lib/catalogue/expand.js';
	import { colourSheet } from '#lib/colour-sheet.svelte.js';
	import { inventory } from '#lib/inventory/inventory.svelte.js';
	import { paintDetail } from '#lib/labels.js';
	import { m } from '#lib/paraglide/messages.js';
	import Swatch from './Swatch.svelte';
	import { Button } from './ui/button/index.js';

	interface Props {
		paint: IndexedPaint;
		/** Defaults to changing the inventory. */
		ontoggle?: (owned: boolean) => void;
	}

	let { paint, ontoggle = (owned) => void inventory.set(paint.id, owned) }: Props = $props();
</script>

<li class="flex items-center gap-1">
	<label
		class="flex min-h-14 min-w-0 grow cursor-pointer items-center gap-3 rounded-lg px-2 py-1 hover:bg-muted"
	>
		<input
			type="checkbox"
			checked={inventory.owned.has(paint.id)}
			disabled={inventory.status === 'loading'}
			onchange={(event) => ontoggle(event.currentTarget.checked)}
			class="size-5 shrink-0 accent-foreground"
		/>
		<Swatch hex={paint.hex} class="size-9" />
		<span class="min-w-0 text-sm">
			<span class="block font-medium">{paint.name}</span>
			<span class="block text-muted-foreground">{paintDetail(paint)}</span>
		</span>
	</label>
	<Button
		variant="ghost"
		size="icon"
		aria-label={m.paint_details({ name: paint.name })}
		onclick={() => colourSheet.openPaint(paint)}
	>
		<Info aria-hidden="true" />
	</Button>
</li>
