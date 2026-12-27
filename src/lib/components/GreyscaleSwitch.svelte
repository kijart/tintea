<script lang="ts">
	import { greyscale } from '#lib/greyscale.svelte.js';
	import { m } from '#lib/paraglide/messages.js';
	import { Button } from './ui/button/index.js';
</script>

<Button
	variant="outline"
	aria-pressed={greyscale.on}
	onclick={() => greyscale.toggle()}
	class="aria-pressed:border-foreground aria-pressed:bg-muted"
>
	{m.view_greys()}
</Button>
