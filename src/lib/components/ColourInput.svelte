<script lang="ts">
	import { Combobox } from 'bits-ui';
	import { tick } from 'svelte';
	import { catalogue } from '#lib/catalogue/catalogue.svelte.js';
	import { searchPaints } from '#lib/catalogue/search.js';
	import { parseHex, type Hex } from '#lib/colour/convert.js';
	import { inventory } from '#lib/inventory/inventory.svelte.js';
	import { paintDetail } from '#lib/labels.js';
	import { m } from '#lib/paraglide/messages.js';
	import Swatch from './Swatch.svelte';

	interface Props {
		value: Hex | null;
		onchange: (hex: Hex) => void;
		/** Needed when a page has several inputs. */
		label?: string;
	}

	let { value, onchange, label }: Props = $props();

	const id = $props.id();
	let query = $state('');
	let open = $state(false);
	let selected = $state('');
	const typedHex = $derived(parseHex(query));
	const found = $derived(searchPaints(query, catalogue.paints));

	/** Opens the list for pasted text too: by default only key presses do. */
	function search(text: string) {
		query = text;
		open = text.trim() !== '';
	}

	/** Clears the field after each choice: it could otherwise name a paint no longer shown. */
	async function select(choice: string) {
		const hex = parseHex(choice) ?? found.find((paint) => paint.id === choice)?.hex;
		if (!hex) return;
		onchange(hex);
		await tick();
		selected = '';
		query = '';
	}
</script>

{#snippet option(hex: Hex, name: string, detail: string)}
	<Swatch {hex} class="size-8" />
	<span class="min-w-0">
		<span class="block font-medium">{name}</span>
		{#if detail}<span class="block text-muted-foreground">{detail}</span>{/if}
	</span>
{/snippet}

<div class="flex items-end gap-3">
	<div class="min-w-0 grow">
		<label for="{id}-search" class="mb-2 block font-medium">
			{label ?? m.colour_input_label()}
		</label>
		<Combobox.Root
			type="single"
			allowDeselect={false}
			bind:open
			bind:value={selected}
			onValueChange={(choice) => void select(choice)}
		>
			<Combobox.Input
				id="{id}-search"
				clearOnDeselect
				oninput={(event) => search(event.currentTarget.value)}
				placeholder={m.colour_input_placeholder()}
				autocomplete="off"
				autocapitalize="off"
				spellcheck="false"
				class="h-11 w-full rounded-lg border border-input bg-background px-3 text-base outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
			/>
			{#if query.trim()}
				<Combobox.Portal>
					<Combobox.Content
						sideOffset={4}
						class="z-50 max-h-[min(20rem,var(--bits-combobox-content-available-height))] w-(--bits-combobox-anchor-width) overflow-hidden rounded-lg border bg-popover text-sm text-popover-foreground shadow-md"
					>
						<Combobox.Viewport class="p-1">
							{#if typedHex}
								<Combobox.Item
									value={typedHex}
									label={typedHex}
									class="flex min-h-11 cursor-pointer items-center gap-3 rounded-md p-2 data-highlighted:bg-muted"
								>
									{@render option(typedHex, typedHex, '')}
								</Combobox.Item>
							{/if}
							{#each found as paint (paint.id)}
								<Combobox.Item
									value={paint.id}
									label={paint.name}
									class="flex min-h-11 cursor-pointer items-center gap-3 rounded-md p-2 data-highlighted:bg-muted"
								>
									{@render option(
										paint.hex,
										paint.name,
										[
											paintDetail(paint),
											inventory.owned.has(paint.id) && m.paint_mine(),
											paint.kind !== 'opaque' && m.swatch_not_representative()
										]
											.filter(Boolean)
											.join(' · ')
									)}
								</Combobox.Item>
							{/each}
							{#if !typedHex && found.length === 0}
								<p class="p-3 text-muted-foreground">
									{#if catalogue.status === 'ready'}
										{m.colour_input_no_results()}
									{:else if catalogue.status === 'error'}
										{m.paints_unavailable()}
									{:else}
										{m.paints_loading()}
									{/if}
								</p>
							{/if}
						</Combobox.Viewport>
					</Combobox.Content>
				</Combobox.Portal>
			{/if}
		</Combobox.Root>
	</div>
	<input
		type="color"
		aria-label={label ? m.colour_picker_for({ label }) : m.colour_picker_label()}
		value={value ?? '#808080'}
		onchange={(event) => void select(event.currentTarget.value)}
		class="size-11 shrink-0 cursor-pointer rounded-lg border bg-background p-1"
	/>
</div>
