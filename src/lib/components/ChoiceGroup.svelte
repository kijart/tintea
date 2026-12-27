<script lang="ts" generics="Value extends string">
	interface Props {
		legend: string;
		name: string;
		value: Value;
		options: { value: Value; label: string; lang?: string }[];
		onchange: (value: Value) => void;
	}

	let { legend, name, value, options, onchange }: Props = $props();
</script>

<fieldset>
	<legend class="mb-2 font-medium">{legend}</legend>
	<div class="flex flex-wrap gap-2">
		{#each options as option (option.value)}
			<label
				lang={option.lang}
				class="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-4 text-sm has-checked:border-foreground has-checked:bg-muted has-focus-visible:ring-3 has-focus-visible:ring-ring"
			>
				<input
					type="radio"
					{name}
					value={option.value}
					checked={option.value === value}
					onchange={() => onchange(option.value)}
					class="size-4 accent-foreground outline-none"
				/>
				{option.label}
			</label>
		{/each}
	</div>
</fieldset>
