<script lang="ts">
	import { page } from '$app/state';
	import FooterMobile from '#lib/components/kurosearch/footer/FooterMobile.svelte';
	import MobileHeader from '#lib/components/kurosearch/header/MobileHeader.svelte';
	import type { Snippet } from 'svelte';
	import LayoutCommon from '../layout-common/LayoutCommon.svelte';
	import { wideLayoutEnabled } from '#lib/store';

	interface Props {
		children: Snippet;
	}
	const { children }: Props = $props();
</script>

<LayoutCommon>
	<!-- <News /> -->

	<MobileHeader />

	<main class:extra-wide={wideLayoutEnabled.value && page.url.pathname === '/'}>
		{@render children()}
	</main>

	<FooterMobile />
</LayoutCommon>

<style>
	main {
		width: 100%;
		flex-grow: 1;
		max-width: var(--body-width);
	}

	main.extra-wide {
		max-width: 90vw;
	}

	@media (min-width: 1000px), (horizontal-viewport-segments: 2) {
		main,
		main.extra-wide {
			width: 100%;
			max-width: none;
			padding-inline: var(--grid-gap);
		}
	}
</style>
