<script lang="ts">
	import { asset, resolve } from '$app/paths';
	import { page } from '$app/state';
	import Blend from '@lucide/svelte/icons/blend';
	import Contrast from '@lucide/svelte/icons/contrast';
	import House from '@lucide/svelte/icons/house';
	import Palette from '@lucide/svelte/icons/palette';
	import Settings from '@lucide/svelte/icons/settings';
	import SwatchBook from '@lucide/svelte/icons/swatch-book';
	import { m } from '#lib/paraglide/messages.js';

	const sections = [
		{ route: '/', href: resolve('/'), label: m.nav_home(), Icon: House },
		{ route: '/combine', href: resolve('combine/'), label: m.nav_combine(), Icon: Palette },
		{
			route: '/transition',
			href: resolve('transition/'),
			label: m.nav_transition(),
			Icon: Blend,
			wideOnly: true
		},
		{
			route: '/shade',
			href: resolve('shade/'),
			label: m.nav_shade(),
			Icon: Contrast,
			wideOnly: true
		},
		{ route: '/paints', href: resolve('paints/'), label: m.nav_paints(), Icon: SwatchBook },
		{ route: '/settings', href: resolve('settings/'), label: m.nav_settings(), Icon: Settings }
	];
</script>

<nav
	aria-label={m.nav_label()}
	class="fixed inset-x-0 bottom-0 z-10 border-t bg-background pb-[env(safe-area-inset-bottom)] lg:sticky lg:top-0 lg:h-dvh lg:border-t-0 lg:border-r lg:p-4"
>
	<p class="mb-6 hidden items-center gap-2 px-3 text-xl font-semibold lg:flex" aria-hidden="true">
		<img src={asset('favicon.svg')} alt="" class="size-7" />
		Tintea
	</p>
	<ul class="grid auto-cols-fr grid-flow-col lg:grid-flow-row lg:gap-1">
		{#each sections as { route, href, label, Icon, wideOnly } (route)}
			<li class={wideOnly ? 'hidden lg:block' : undefined}>
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- resolved above -->
				<a
					{href}
					aria-current={page.route.id === route ? 'page' : undefined}
					class="flex min-h-14 flex-col items-center justify-center gap-1 text-xs text-muted-foreground outline-offset-[-2px] hover:text-foreground aria-[current=page]:font-semibold aria-[current=page]:text-foreground lg:min-h-11 lg:flex-row lg:justify-start lg:gap-3 lg:rounded-lg lg:px-3 lg:text-sm lg:aria-[current=page]:bg-muted"
				>
					<Icon class="size-5" aria-hidden="true" />
					{label}
				</a>
			</li>
		{/each}
	</ul>
</nav>
