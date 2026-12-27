<script lang="ts">
	let { label, value = $bindable('') }: { label: string; value?: string } = $props();
</script>

<label class="block">
	<span class="mb-2 block font-medium">{label}</span>
	<input
		type="search"
		bind:value
		autocomplete="off"
		autocapitalize="off"
		spellcheck="false"
		class="h-11 w-full rounded-lg border border-input bg-background px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
	/>
</label>
