<script lang="ts">
	import { catalogue } from '#lib/catalogue/catalogue.svelte.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Popover from '#lib/components/ui/popover/index.js';
	import { m } from '#lib/paraglide/messages.js';
	import { brandFilter } from '#lib/preferences/brands.svelte.js';

	const count = $derived(brandFilter.selected.size);
</script>

<Popover.Root>
	<Popover.Trigger>
		{#snippet child({ props })}
			<Button {...props} variant="outline">
				{count ? m.brands_some({ count }) : m.brands_all()}
			</Button>
		{/snippet}
	</Popover.Trigger>
	<Popover.Content align="start" aria-label={m.brands_title()} class="p-2">
		<ul class="max-h-72 overflow-y-auto">
			{#each catalogue.brands as brand (brand)}
				<li>
					<label
						class="flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-2 hover:bg-muted"
					>
						<input
							type="checkbox"
							checked={brandFilter.selected.has(brand)}
							onchange={() => brandFilter.toggle(brand)}
							class="size-4 accent-foreground"
						/>
						{brand}
					</label>
				</li>
			{/each}
		</ul>
		{#if count}
			<Button variant="ghost" onclick={() => brandFilter.clear()}>{m.brands_clear()}</Button>
		{/if}
	</Popover.Content>
</Popover.Root>
