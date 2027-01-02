<script lang="ts">
	interface Props {
		label: string;
		/** Explains what the switch is for. */
		hint?: string;
		checked: boolean;
		onchange: () => void;
	}

	let { label, hint, checked, onchange }: Props = $props();

	const id = $props.id();
</script>

<label class="flex min-h-11 cursor-pointer items-center gap-3">
	<input
		type="checkbox"
		role="switch"
		aria-labelledby="{id}-label"
		aria-describedby={hint ? `${id}-hint` : undefined}
		{checked}
		{onchange}
		class="relative h-6 w-10 shrink-0 cursor-pointer appearance-none rounded-full bg-muted-foreground transition-colors outline-none before:absolute before:top-1 before:left-1 before:size-4 before:rounded-full before:bg-background before:transition-transform checked:bg-foreground checked:before:translate-x-4 focus-visible:ring-3 focus-visible:ring-ring"
	/>
	<span>
		<span id="{id}-label" class="block font-medium">{label}</span>
		{#if hint}
			<span id="{id}-hint" class="block text-sm text-muted-foreground">{hint}</span>
		{/if}
	</span>
</label>
