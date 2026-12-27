<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { parseHex, type Hex } from '#lib/colour/convert.js';
	import { shadeRamp, type RampRole } from '#lib/colour/ramp.js';
	import BrandFilter from '#lib/components/BrandFilter.svelte';
	import CatalogueError from '#lib/components/CatalogueError.svelte';
	import ColourInput from '#lib/components/ColourInput.svelte';
	import ColourSteps from '#lib/components/ColourSteps.svelte';
	import GreyscaleSwitch from '#lib/components/GreyscaleSwitch.svelte';
	import OnlyMineSwitch from '#lib/components/OnlyMineSwitch.svelte';
	import { rampLabels } from '#lib/labels.js';
	import { m } from '#lib/paraglide/messages.js';
	import { onlyMine } from '#lib/preferences/only-mine.svelte.js';
	import { shadePath } from '#lib/tool-paths.js';

	const base = $derived(parseHex(page.url.searchParams.get('c') ?? ''));
	const ramp = $derived(base ? shadeRamp(base) : []);
	const lacks = (...roles: RampRole[]) =>
		roles.some((role) => !ramp.some((step) => step.role === role));

	function show(hex: Hex) {
		void goto(resolve(shadePath(hex)), { replace: true, reset: false });
	}
</script>

<svelte:head><title>{m.nav_shade()} · Tintea</title></svelte:head>

<h1 class="text-3xl font-semibold">{m.nav_shade()}</h1>
<p class="mt-1 text-muted-foreground">{m.shade_intro()}</p>

<div class="mt-6 grid gap-8 lg:grid-cols-[20rem_minmax(0,1fr)]">
	<div class="space-y-6">
		<ColourInput value={base} onchange={show} />
		<div class="space-y-3">
			<OnlyMineSwitch />
			{#if !onlyMine.on}<BrandFilter />{/if}
		</div>
		<CatalogueError />
	</div>

	{#if base}
		<section aria-labelledby="result" class="space-y-4">
			<h2 id="result" class="sr-only">{m.result_title()}</h2>
			<GreyscaleSwitch />
			<ColourSteps steps={ramp.map(({ role, hex }) => ({ hex, label: rampLabels[role]() }))} />
			{#if lacks('highlight', 'brightHighlight')}
				<p class="text-sm text-muted-foreground">{m.shade_too_light()}</p>
			{/if}
			{#if lacks('deepShadow', 'shadow')}
				<p class="text-sm text-muted-foreground">{m.shade_too_dark()}</p>
			{/if}
		</section>
	{:else}
		<div class="rounded-xl border border-dashed p-8 text-center">
			<p class="font-medium">{m.combine_empty_title()}</p>
			<p class="mt-1 text-sm text-muted-foreground">{m.combine_empty_hint()}</p>
		</div>
	{/if}
</div>
