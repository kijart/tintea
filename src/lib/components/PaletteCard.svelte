<script lang="ts">
	import { resolve } from '$app/paths';
	import { colourSheet } from '#lib/colour-sheet.svelte.js';
	import type { Palette } from '#lib/colour/palette.js';
	import { combinePath } from '#lib/combine.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { harmonyLabels } from '#lib/labels.js';
	import { m } from '#lib/paraglide/messages.js';
	import Swatch from './Swatch.svelte';

	interface Props {
		title: string;
		palette: Palette;
		onanother: () => void;
	}

	let { title, palette, onanother }: Props = $props();
</script>

<section aria-labelledby="palette" class="overflow-hidden rounded-2xl border bg-card">
	<ul class="flex">
		{#each palette.colours as hex, index (index)}
			<li class="min-w-0 flex-1">
				<button
					type="button"
					aria-label={m.colour_details({ hex })}
					onclick={() => colourSheet.open(hex)}
					class="block w-full cursor-pointer outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset"
				>
					<Swatch {hex} class="h-44 rounded-none lg:h-64" />
					<span class="block py-2 font-mono text-xs sm:text-sm">{hex}</span>
				</button>
			</li>
		{/each}
	</ul>
	<div class="flex flex-wrap items-center gap-2 border-t p-4">
		<div class="mr-auto">
			<h2 id="palette" class="font-semibold">{title}</h2>
			<p class="text-sm text-muted-foreground">{harmonyLabels[palette.harmony].name()}</p>
		</div>
		<Button variant="outline" onclick={onanother}>{m.palette_another()}</Button>
		<Button href={resolve(combinePath(palette.colours[0], palette.harmony))}>
			{m.palette_explore()}
		</Button>
	</div>
</section>
