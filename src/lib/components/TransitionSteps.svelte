<script lang="ts">
	import type { Hex } from '#lib/colour/convert.js';
	import { transition } from '#lib/colour/mix.js';
	import { m } from '#lib/paraglide/messages.js';
	import ColourSteps from './ColourSteps.svelte';

	let { a, b, steps }: { a: Hex; b: Hex; steps: number } = $props();

	const mixes = $derived(
		transition(a, b, steps).map(({ hex, share }) => {
			const to = Math.round(share * 100);
			return { hex, label: m.transition_share({ from: 100 - to, to }) };
		})
	);
</script>

<ColourSteps steps={mixes} within="close" />
