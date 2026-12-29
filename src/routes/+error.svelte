<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { Button } from '#lib/components/ui/button/index.js';
	import { m } from '#lib/paraglide/messages.js';

	const title = $derived(page.status === 404 ? m.error_not_found() : m.error_other());
</script>

<svelte:head><title>{title} · Tintea</title></svelte:head>

<h1 class="text-3xl font-semibold">{title}</h1>
<Button href={resolve('/')} class="mt-6 min-h-11">{m.error_home()}</Button>
