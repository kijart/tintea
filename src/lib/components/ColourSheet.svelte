<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { MediaQuery } from 'svelte/reactivity';
	import { colourSheet } from '#lib/colour-sheet.svelte.js';
	import type { Hex } from '#lib/colour/convert.js';
	import { combinePath } from '#lib/combine.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Drawer from '#lib/components/ui/drawer/index.js';
	import * as Sheet from '#lib/components/ui/sheet/index.js';
	import { m } from '#lib/paraglide/messages.js';
	import CatalogueError from './CatalogueError.svelte';
	import CopyButton from './CopyButton.svelte';
	import OnlyMineSwitch from './OnlyMineSwitch.svelte';
	import PaintMatches from './PaintMatches.svelte';
	import Swatch from './Swatch.svelte';

	const wide = new MediaQuery('min-width: 1024px');

	afterNavigate(() => colourSheet.close());
</script>

{#snippet details(hex: Hex)}
	<div class="space-y-5 overflow-y-auto p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
		<Swatch {hex} class="h-32" />
		<CopyButton text={hex} />
		<section aria-labelledby="sheet-paints" class="space-y-3">
			<h3 id="sheet-paints" class="font-medium">{m.paints_closest()}</h3>
			<PaintMatches {hex} />
			<OnlyMineSwitch />
			<CatalogueError />
		</section>
		<div class="flex flex-wrap gap-2">
			<Button href={resolve(combinePath(hex))}>{m.sheet_combine()}</Button>
			<Button variant="outline" onclick={() => colourSheet.close()}>{m.close()}</Button>
		</div>
	</div>
{/snippet}

{#if colourSheet.hex}
	{#if wide.current}
		<Sheet.Root bind:open={colourSheet.isOpen}>
			<Sheet.Content showCloseButton={false} class="gap-0" aria-describedby={undefined}>
				<Sheet.Title class="px-4 pt-4 font-mono text-xl">{colourSheet.hex}</Sheet.Title>
				{@render details(colourSheet.hex)}
			</Sheet.Content>
		</Sheet.Root>
	{:else}
		<Drawer.Root bind:open={colourSheet.isOpen} shouldScaleBackground={false}>
			<Drawer.Content aria-describedby={undefined}>
				<Drawer.Title class="px-4 pt-4 font-mono text-xl">{colourSheet.hex}</Drawer.Title>
				{@render details(colourSheet.hex)}
			</Drawer.Content>
		</Drawer.Root>
	{/if}
{/if}
