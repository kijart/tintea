<script lang="ts">
	import { resolve } from '$app/paths';
	import type { IndexedPaint } from '#lib/catalogue/expand.js';
	import { colourSheet } from '#lib/colour-sheet.svelte.js';
	import type { Hex } from '#lib/colour/convert.js';
	import { combinePath, shadePath, transitionPath } from '#lib/tool-paths.js';
	import { inventory } from '#lib/inventory/inventory.svelte.js';
	import { paintDetail } from '#lib/labels.js';
	import { m } from '#lib/paraglide/messages.js';
	import CatalogueError from './CatalogueError.svelte';
	import CopyButton from './CopyButton.svelte';
	import OnlyMineSwitch from './OnlyMineSwitch.svelte';
	import PaintMatches from './PaintMatches.svelte';
	import Swatch from './Swatch.svelte';
	import UnsavedNotice from './UnsavedNotice.svelte';
	import { Button } from './ui/button/index.js';

	let { hex, paint }: { hex: Hex; paint: IndexedPaint | null } = $props();
</script>

<div class="space-y-5 overflow-y-auto p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
	{#if paint}
		<p class="text-muted-foreground">{paintDetail(paint)}</p>
	{/if}
	<Swatch {hex} class="h-32" />
	{#if paint}
		<label class="flex min-h-11 cursor-pointer items-center gap-3">
			<input
				type="checkbox"
				checked={inventory.owned.has(paint.id)}
				disabled={inventory.status === 'loading'}
				onchange={(event) => void inventory.set(paint.id, event.currentTarget.checked)}
				class="size-5 accent-foreground"
			/>
			<span class="font-medium">{m.paint_owned()}</span>
		</label>
		<UnsavedNotice />
	{/if}
	<div class="flex flex-wrap items-center gap-3">
		{#if paint}<span class="font-mono">{hex}</span>{/if}
		{#key hex}<CopyButton text={hex} />{/key}
	</div>
	<section aria-labelledby="sheet-paints" class="space-y-3">
		<h3 id="sheet-paints" class="font-medium">
			{paint ? m.paint_equivalents() : m.paints_closest()}
		</h3>
		{#if paint && (paint.kind !== 'opaque' || paint.suspect)}
			<p class="text-sm text-muted-foreground">
				{paint.suspect ? m.paint_suspect() : m.paint_no_equivalents()}
			</p>
		{:else}
			<PaintMatches {hex} excludeBrand={paint?.brand} />
			<OnlyMineSwitch />
		{/if}
		<CatalogueError />
	</section>
	<div class="flex flex-wrap gap-2">
		<Button href={resolve(combinePath(hex))}>{m.sheet_combine()}</Button>
		<Button variant="outline" href={resolve(transitionPath({ a: hex }))}>
			{m.sheet_transition()}
		</Button>
		<Button variant="outline" href={resolve(shadePath(hex))}>{m.nav_shade()}</Button>
		<Button variant="outline" onclick={() => colourSheet.close()}>{m.close()}</Button>
	</div>
</div>
