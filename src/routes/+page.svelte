<script lang="ts">
	import { asset, resolve } from '$app/paths';
	import Blend from '@lucide/svelte/icons/blend';
	import Contrast from '@lucide/svelte/icons/contrast';
	import PaletteIcon from '@lucide/svelte/icons/palette';
	import SwatchBook from '@lucide/svelte/icons/swatch-book';
	import { dailyPalette, randomPalette, type Palette } from '#lib/colour/palette.js';
	import PaletteCard from '#lib/components/PaletteCard.svelte';
	import { m } from '#lib/paraglide/messages.js';

	const tools = [
		{
			href: resolve('combine/'),
			label: m.nav_combine(),
			hint: m.combine_intro(),
			Icon: PaletteIcon
		},
		{
			href: resolve('transition/'),
			label: m.nav_transition(),
			hint: m.transition_intro(),
			Icon: Blend
		},
		{
			href: resolve('shade/'),
			label: m.nav_shade(),
			hint: m.shade_intro(),
			Icon: Contrast
		},
		{
			href: resolve('paints/'),
			label: m.nav_paints(),
			hint: m.paints_intro(),
			Icon: SwatchBook
		}
	];

	let daily = $state.raw(dailyPalette(new Date()));
	let random = $state.raw<Palette | null>(null);

	/** An installed app can stay open for days. */
	function refreshDaily() {
		if (document.visibilityState === 'visible') daily = dailyPalette(new Date());
	}
</script>

<svelte:document onvisibilitychange={refreshDaily} />

<svelte:head><title>Tintea</title></svelte:head>

<h1 class="flex items-center gap-2 text-3xl font-semibold">
	<img src={asset('favicon.svg')} alt="" class="size-9 lg:hidden" />
	Tintea
</h1>
<p class="mt-1 text-muted-foreground">{m.app_tagline()}</p>

<div class="mt-6 space-y-6">
	<PaletteCard
		title={random ? m.palette_random() : m.palette_daily()}
		palette={random ?? daily}
		onanother={() => (random = randomPalette())}
	/>

	<ul class="grid gap-4 sm:grid-cols-2">
		{#each tools as { href, label, hint, Icon } (href)}
			<li>
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- resolved above -->
				<a
					{href}
					class="flex h-full items-center gap-4 rounded-2xl border bg-card p-4 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring"
				>
					<Icon class="size-6 shrink-0" aria-hidden="true" />
					<span>
						<span class="block font-semibold">{label}</span>
						<span class="block text-sm text-muted-foreground">{hint}</span>
					</span>
				</a>
			</li>
		{/each}
	</ul>
</div>
