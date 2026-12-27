<script lang="ts">
	import type { Hex } from '#lib/colour/convert.js';
	import { cn } from '#lib/utils.js';

	/** Decorative: the colour must always be named in text next to it. */
	let { hex, class: className }: { hex: Hex; class?: string } = $props();
</script>

<span
	aria-hidden="true"
	class={cn('block shrink-0 rounded-lg ring-1 ring-foreground/15 ring-inset', className)}
	style:background-color={hex}
></span>
