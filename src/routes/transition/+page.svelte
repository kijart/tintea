<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import ArrowUpDown from '@lucide/svelte/icons/arrow-up-down';
	import { parseHex, type Hex } from '#lib/colour/convert.js';
	import { isMuddy, STEPS } from '#lib/colour/mix.js';
	import BrandFilter from '#lib/components/BrandFilter.svelte';
	import CatalogueError from '#lib/components/CatalogueError.svelte';
	import ColourInput from '#lib/components/ColourInput.svelte';
	import MuddyNotice from '#lib/components/MuddyNotice.svelte';
	import GreyscaleSwitch from '#lib/components/GreyscaleSwitch.svelte';
	import OnlyMineSwitch from '#lib/components/OnlyMineSwitch.svelte';
	import TransitionSteps from '#lib/components/TransitionSteps.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import { m } from '#lib/paraglide/messages.js';
	import { onlyMine } from '#lib/preferences/only-mine.svelte.js';
	import { transitionPath, type TransitionQuery } from '#lib/tool-paths.js';

	const id = $props.id();
	const query = $derived(page.url.searchParams);
	const a = $derived(parseHex(query.get('a') ?? ''));
	const b = $derived(parseHex(query.get('b') ?? ''));
	const via = $derived(parseHex(query.get('via') ?? ''));
	const steps = $derived.by(() => {
		const count = Number(query.get('n'));
		return Number.isInteger(count) && count >= STEPS.min && count <= STEPS.max
			? count
			: STEPS.default;
	});

	let title = $state<HTMLElement | null>(null);

	/** Choosing another end discards the bridge, which only suits the previous ones. */
	function show(change: Partial<TransitionQuery>, replace = true) {
		return goto(resolve(transitionPath({ a, b, steps, ...change })), { replace, reset: false });
	}

	/** Adds a history entry, so that Back undoes it. The button pressed disappears. */
	async function cross(bridge: Hex | null) {
		await show({ via: bridge }, false);
		title?.focus();
	}
</script>

<svelte:head><title>{m.nav_transition()} · Tintea</title></svelte:head>

<h1 class="text-3xl font-semibold">{m.nav_transition()}</h1>
<p class="mt-1 text-muted-foreground">{m.transition_intro()}</p>

<div class="mt-6 grid gap-8 lg:grid-cols-[20rem_minmax(0,1fr)]">
	<div class="space-y-6">
		<div class="space-y-4">
			<ColourInput
				label={m.transition_from()}
				value={a}
				onchange={(hex: Hex) => void show({ a: hex })}
			/>
			<ColourInput
				label={m.transition_to()}
				value={b}
				onchange={(hex: Hex) => void show({ b: hex })}
			/>
			<Button variant="outline" disabled={!a && !b} onclick={() => show({ a: b, b: a, via })}>
				<ArrowUpDown aria-hidden="true" />
				{m.transition_swap()}
			</Button>
		</div>
		<div>
			<div class="flex justify-between font-medium">
				<label for="{id}-steps">{m.transition_steps()}</label>
				<output for="{id}-steps">{steps}</output>
			</div>
			<input
				id="{id}-steps"
				type="range"
				min={STEPS.min}
				max={STEPS.max}
				value={steps}
				oninput={(event) => void show({ steps: event.currentTarget.valueAsNumber, via })}
				class="h-11 w-full cursor-pointer accent-foreground"
			/>
		</div>
		<div class="space-y-3">
			<OnlyMineSwitch />
			{#if !onlyMine.on}<BrandFilter />{/if}
		</div>
		<CatalogueError />
	</div>

	{#if a && b}
		<section aria-labelledby="result" class="space-y-4">
			<h2 id="result" bind:this={title} tabindex="-1" class="sr-only">{m.result_title()}</h2>
			<GreyscaleSwitch />
			{#if via}
				<div class="flex flex-wrap items-center justify-between gap-3">
					<p>{m.transition_via({ hex: via })}</p>
					<Button variant="outline" onclick={() => cross(null)}>{m.transition_direct()}</Button>
				</div>
				<TransitionSteps {a} b={via} {steps} />
				<TransitionSteps a={via} {b} {steps} />
			{:else}
				{#if isMuddy(a, b)}<MuddyNotice {a} {b} onbridge={cross} />{/if}
				<TransitionSteps {a} {b} {steps} />
			{/if}
			<p class="text-sm text-muted-foreground">{m.transition_approximate()}</p>
		</section>
	{:else}
		<div class="rounded-xl border border-dashed p-8 text-center">
			<p class="font-medium">{m.transition_empty_title()}</p>
			<p class="mt-1 text-sm text-muted-foreground">{m.combine_empty_hint()}</p>
		</div>
	{/if}
</div>
