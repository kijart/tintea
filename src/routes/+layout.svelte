<script lang="ts">
	import './layout.css';
	import { getLocale } from '#lib/paraglide/runtime.js';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	document.documentElement.lang = getLocale();
</script>

{@render children()}
