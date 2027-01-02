<script lang="ts">
	import { greyscale } from '#lib/greyscale.svelte.js';
	import { m } from '#lib/paraglide/messages.js';
	import Switch from './Switch.svelte';
</script>

<Switch
	label={m.greys()}
	hint={m.greys_hint()}
	checked={greyscale.on}
	onchange={() => greyscale.toggle()}
/>
