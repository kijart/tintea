<script lang="ts" module>
	import type { BackupError } from '#lib/inventory/backup.js';

	type ImportError = BackupError | 'tooLarge' | 'unreadable';

	/** Outside the component because changing the language draws it again. */
	const pending = $state<{ error: ImportError | null; ids: string[] | null; confirming: boolean }>({
		error: null,
		ids: null,
		confirming: false
	});
</script>

<script lang="ts">
	import { beforeNavigate } from '$app/navigation';
	import { tick } from 'svelte';
	import { catalogue } from '#lib/catalogue/catalogue.svelte.js';
	import { createBackup, readBackup } from '#lib/inventory/backup.js';
	import { inventory } from '#lib/inventory/inventory.svelte.js';
	import { m } from '#lib/paraglide/messages.js';
	import UnsavedNotice from './UnsavedNotice.svelte';
	import { Button } from './ui/button/index.js';

	/** Far above any real inventory. */
	const MAX_BYTES = 5 * 1024 * 1024;

	const errors: Record<ImportError, () => string> = {
		notJson: m.backup_error_not_json,
		notTintea: m.backup_error_not_tintea,
		newerVersion: m.backup_error_newer,
		invalid: m.backup_error_invalid,
		tooLarge: m.backup_error_too_large,
		unreadable: m.backup_error_unreadable
	};

	let preview = $state<HTMLElement | null>(null);
	let title = $state<HTMLElement | null>(null);

	const added = $derived(pending.ids?.filter((id) => !inventory.owned.has(id)).length ?? 0);
	const removed = $derived.by(() => {
		const kept = new Set(pending.ids);
		return [...inventory.owned].filter((id) => !kept.has(id)).length;
	});
	const unavailable = $derived.by(() => {
		const known = new Set(catalogue.paints.map(({ id }) => id));
		return pending.ids?.filter((id) => !known.has(id)).length ?? 0;
	});

	beforeNavigate(() => finish(false));

	function exportPaints() {
		const now = new Date();
		const url = URL.createObjectURL(
			new Blob([createBackup(inventory.owned, now)], { type: 'application/json' })
		);
		const day = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
			.map((part) => String(part).padStart(2, '0'))
			.join('-');
		const link = document.createElement('a');
		link.href = url;
		link.download = `tintea-paints-${day}.json`;
		link.click();
		// The browser reads the file after the click has been handled.
		setTimeout(() => URL.revokeObjectURL(url), 60_000);
	}

	async function readFile(input: HTMLInputElement) {
		const file = input.files?.[0];
		if (!file) return;
		finish(false);
		const result =
			file.size > MAX_BYTES
				? { error: 'tooLarge' as const }
				: await file.text().then(readBackup, () => ({ error: 'unreadable' as const }));
		// Allows the same file to be chosen again.
		input.value = '';
		if ('error' in result) {
			pending.error = result.error;
			return;
		}
		pending.ids = result.ids;
		await tick();
		preview?.focus();
	}

	async function apply(change: (ids: string[]) => Promise<void>) {
		if (pending.ids) await change($state.snapshot(pending.ids));
		finish(true);
	}

	function finish(focus: boolean) {
		pending.error = null;
		pending.ids = null;
		pending.confirming = false;
		if (focus) title?.focus();
	}
</script>

<section aria-labelledby="backup" class="space-y-3">
	<h2 id="backup" bind:this={title} tabindex="-1" class="text-xl font-semibold outline-none">
		{m.backup_title()}
	</h2>
	<p>{m.backup_hint()}</p>
	<UnsavedNotice />
	<p role="status" class="text-sm text-muted-foreground">
		{m.paints_count({ count: inventory.owned.size })}
	</p>
	<div class="flex flex-wrap gap-2">
		<Button variant="outline" disabled={inventory.owned.size === 0} onclick={exportPaints}>
			{m.backup_export()}
		</Button>
		<label
			class="inline-flex h-11 cursor-pointer items-center rounded-lg border bg-background px-4 text-sm font-medium hover:bg-muted has-focus-visible:ring-3 has-focus-visible:ring-ring"
		>
			{m.backup_import()}
			<input
				type="file"
				accept="application/json,.json"
				disabled={inventory.status === 'loading'}
				onchange={(event) => void readFile(event.currentTarget)}
				class="sr-only"
			/>
		</label>
	</div>

	<div role="alert">
		{#if pending.error}<p class="rounded-lg border p-4 text-sm">{errors[pending.error]()}</p>{/if}
	</div>

	{#if pending.ids}
		<div
			bind:this={preview}
			role="group"
			aria-labelledby="backup-preview"
			tabindex="-1"
			class="space-y-4 rounded-xl border p-4 outline-none"
		>
			<div id="backup-preview" class="text-sm">
				<p class="font-medium">{m.backup_total({ count: pending.ids.length })}</p>
				{#if pending.confirming}
					<p>{m.backup_removed({ count: removed })}</p>
				{:else}
					<p>{m.backup_new({ count: added })}</p>
					{#if catalogue.status === 'ready' && unavailable}
						<p>{m.backup_unavailable({ count: unavailable })}</p>
					{/if}
				{/if}
			</div>
			<div class="flex flex-wrap gap-2">
				{#if pending.confirming}
					<Button onclick={() => apply((ids) => inventory.replace(ids))}>
						{m.backup_replace_confirm()}
					</Button>
				{:else}
					<Button onclick={() => apply((ids) => inventory.add(ids))}>{m.backup_add()}</Button>
					<Button
						variant="outline"
						onclick={() => {
							pending.confirming = true;
							preview?.focus();
						}}
					>
						{m.backup_replace()}
					</Button>
				{/if}
				<Button variant="ghost" onclick={() => finish(true)}>{m.cancel()}</Button>
			</div>
		</div>
	{/if}
</section>
