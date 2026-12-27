<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { MediaQuery } from 'svelte/reactivity';
	import { colourSheet } from '#lib/colour-sheet.svelte.js';
	import * as Drawer from '#lib/components/ui/drawer/index.js';
	import * as Sheet from '#lib/components/ui/sheet/index.js';
	import { cn } from '#lib/utils.js';
	import SheetDetails from './SheetDetails.svelte';

	const wide = new MediaQuery('min-width: 1024px');
	let title = $state<HTMLElement | null>(null);
	let wasOpen = false;

	const heading = $derived(colourSheet.paint?.name ?? colourSheet.hex);
	const headingClass = $derived(
		cn('px-4 pt-4 text-xl outline-none', !colourSheet.paint && 'font-mono')
	);

	// Moving to another paint removes the button that had the focus.
	$effect(() => {
		const { isOpen, hex, paint } = colourSheet;
		if (isOpen && wasOpen && (hex || paint)) title?.focus();
		wasOpen = isOpen;
	});

	afterNavigate(() => colourSheet.close());
</script>

{#if colourSheet.hex}
	{#if wide.current}
		<Sheet.Root bind:open={colourSheet.isOpen}>
			<Sheet.Content showCloseButton={false} class="gap-0" aria-describedby={undefined}>
				<Sheet.Title bind:ref={title} tabindex={-1} class={headingClass}>{heading}</Sheet.Title>
				{#key colourSheet.paint?.id ?? colourSheet.hex}
					<SheetDetails hex={colourSheet.hex} paint={colourSheet.paint} />
				{/key}
			</Sheet.Content>
		</Sheet.Root>
	{:else}
		<Drawer.Root bind:open={colourSheet.isOpen} autoFocus shouldScaleBackground={false}>
			<Drawer.Content aria-describedby={undefined}>
				<Drawer.Title bind:ref={title} tabindex={-1} class={headingClass}>{heading}</Drawer.Title>
				{#key colourSheet.paint?.id ?? colourSheet.hex}
					<SheetDetails hex={colourSheet.hex} paint={colourSheet.paint} />
				{/key}
			</Drawer.Content>
		</Drawer.Root>
	{/if}
{/if}
