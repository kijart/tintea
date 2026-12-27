<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { isNeutral, parseHex, type Hex } from '#lib/colour/convert.js';
	import { HARMONIES, type Harmony } from '#lib/colour/harmony.js';
	import { combinePath } from '#lib/tool-paths.js';
	import BrandFilter from '#lib/components/BrandFilter.svelte';
	import CatalogueError from '#lib/components/CatalogueError.svelte';
	import ChoiceGroup from '#lib/components/ChoiceGroup.svelte';
	import ColourInput from '#lib/components/ColourInput.svelte';
	import HarmonyResults from '#lib/components/HarmonyResults.svelte';
	import OnlyMineSwitch from '#lib/components/OnlyMineSwitch.svelte';
	import { harmonyLabels } from '#lib/labels.js';
	import { m } from '#lib/paraglide/messages.js';
	import { onlyMine } from '#lib/preferences/only-mine.svelte.js';

	const base = $derived(parseHex(page.url.searchParams.get('c') ?? ''));
	const harmony = $derived(
		HARMONIES.find((name) => name === page.url.searchParams.get('h')) ?? 'complementary'
	);
	const neutral = $derived(base !== null && isNeutral(base));

	function show(hex: Hex, chosen: Harmony) {
		void goto(resolve(combinePath(hex, chosen)), {
			replace: true,
			reset: false
		});
	}
</script>

<svelte:head><title>{m.nav_combine()} · Tintea</title></svelte:head>

<h1 class="text-3xl font-semibold">{m.nav_combine()}</h1>
<p class="mt-1 text-muted-foreground">{m.combine_intro()}</p>

<div class="mt-6 grid gap-8 lg:grid-cols-[20rem_minmax(0,1fr)]">
	<div class="space-y-6">
		<ColourInput value={base} onchange={(hex: Hex) => show(hex, harmony)} />
		{#if base && neutral}
			<p class="rounded-lg border p-4 text-sm">{m.combine_neutral()}</p>
		{:else if base}
			<div>
				<ChoiceGroup
					legend={m.harmony_title()}
					name="harmony"
					value={harmony}
					options={HARMONIES.map((value) => ({ value, label: harmonyLabels[value].name() }))}
					onchange={(chosen: Harmony) => show(base, chosen)}
				/>
				<p class="mt-3 text-sm text-muted-foreground">{harmonyLabels[harmony].hint()}</p>
			</div>
		{/if}
		<div class="space-y-3">
			<OnlyMineSwitch />
			{#if !onlyMine.on}<BrandFilter />{/if}
		</div>
		<CatalogueError />
	</div>

	{#if base}
		<HarmonyResults {base} harmony={neutral ? 'monochromatic' : harmony} />
	{:else}
		<div class="rounded-xl border border-dashed p-8 text-center">
			<p class="font-medium">{m.combine_empty_title()}</p>
			<p class="mt-1 text-sm text-muted-foreground">{m.combine_empty_hint()}</p>
		</div>
	{/if}
</div>
