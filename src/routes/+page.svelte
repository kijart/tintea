<script lang="ts">
	import { resolve } from '$app/paths';
	import PaletteIcon from '@lucide/svelte/icons/palette';
	import { dailyPalette, randomPalette, type Palette } from '#lib/colour/palette.js';
	import PaletteCard from '#lib/components/PaletteCard.svelte';
	import { m } from '#lib/paraglide/messages.js';

	let daily = $state.raw(dailyPalette(new Date()));
	let random = $state.raw<Palette | null>(null);

	/** An installed app can stay open for days. */
	function refreshDaily() {
		if (document.visibilityState === 'visible') daily = dailyPalette(new Date());
	}
</script>

<svelte:document onvisibilitychange={refreshDaily} />

<svelte:head><title>Tintea</title></svelte:head>

<h1 class="text-3xl font-semibold">Tintea</h1>
<p class="mt-1 text-muted-foreground">{m.app_tagline()}</p>

<div class="mt-6 space-y-6">
	<PaletteCard
		title={random ? m.palette_random() : m.palette_daily()}
		palette={random ?? daily}
		onanother={() => (random = randomPalette())}
	/>

	<a
		href={resolve('combine/')}
		class="flex items-center gap-4 rounded-2xl border bg-card p-4 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring sm:max-w-md"
	>
		<PaletteIcon class="size-6 shrink-0" aria-hidden="true" />
		<span>
			<span class="block font-semibold">{m.nav_combine()}</span>
			<span class="block text-sm text-muted-foreground">{m.combine_intro()}</span>
		</span>
	</a>
</div>
