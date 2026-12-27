<script lang="ts">
	import { getPostId } from '#lib/logic/id-utils';
	import { pauseVideo, targetVideo } from '#lib/store/active-video.svelte';
	import FullscreenPost from '../post-fullscreen/FullscreenPost.svelte';
	import MosaicPost from '../post/MosaicPost.svelte';
	import SingleColumnPost from '../post/SingleColumnPost.svelte';
	import { keybindResultsNext, keybindResultsPrev } from '#lib/logic/keybinds/keyboard-utils';
	import { clamp } from '#lib/logic/math';
	import { resultColumns, results } from '#lib/store';
	import { pushState } from '$app/navigation';
	import { onMount } from 'svelte';

	interface Props {
		onsortfilterupdate?: () => void;
		onendreached: () => void;
	}

	let { onendreached }: Props = $props();

	let focusIndex = $state<number | undefined>(undefined);
	let fullscreenIndex = $state<undefined | number>(undefined);
	let fullscreenCurrentTime = $state<undefined | number>(undefined);
	let foldableLayout = $state(false);

	onMount(() => {
		const mediaQueries = [
			window.matchMedia('(min-width: 1000px)'),
			window.matchMedia('(horizontal-viewport-segments: 2)')
		];
		const updateLayout = () => {
			foldableLayout = mediaQueries.some((query) => query.matches);
		};
		updateLayout();
		mediaQueries.forEach((query) => query.addEventListener('change', updateLayout));
		window.addEventListener('resize', updateLayout);
		return () => {
			mediaQueries.forEach((query) => query.removeEventListener('change', updateLayout));
			window.removeEventListener('resize', updateLayout);
		};
	});

	let showMasonry = $derived(foldableLayout || resultColumns.value > 1);

	const exitFullscreen = async (index: number) => {
		fullscreenIndex = undefined;
		fullscreenCurrentTime = undefined;
		await focusPost(index);
	};

	const onfullscreen = (index: number, currentTime?: number) => {
		pauseVideo();
		fullscreenIndex = index;
		fullscreenCurrentTime = currentTime;
	};

	$effect(() => {
		if (fullscreenIndex !== undefined) {
			pushState('', { ...history.state, fullscreen: true });
		} else {
			if (history.state?.fullscreen) {
				history.back();
			}
		}
	});

	const findCurrentPostIndex = () => {
		let element = document.activeElement;
		while (element && !element.classList.contains('post')) {
			element = element.parentElement;
		}
		if (element) {
			const id = element.id;
			return results.value.posts.findIndex((post) => getPostId(post.id) === id);
		}
		return undefined;
	};

	const nextFocus = () => {
		if (focusIndex === undefined) {
			focusIndex = findCurrentPostIndex();
		}
		return focusIndex == undefined ? 0 : clamp(focusIndex + 1, 0, results.value.posts.length - 1);
	};
	const prevFocus = () => {
		if (focusIndex === undefined) {
			focusIndex = findCurrentPostIndex();
		}
		return focusIndex == undefined ? 0 : clamp(focusIndex - 1, 0, results.value.posts.length - 1);
	};

	const focusPost = async (index: number) => {
		const postList = document.getElementsByTagName('article');
		const postElement = postList[index] as HTMLElement;
		postElement.scrollIntoView();
		postElement.focus({ focusVisible: true });

		setTimeout(() => {
			let video = postElement.querySelector('video');
			if (video) {
				targetVideo(video);
			}
		}, 0);
	};
</script>

<svelte:window
	onkeydown={(event) => {
		if (keybindResultsNext(event)) {
			focusIndex = nextFocus();
			focusPost(focusIndex);
		}
		if (keybindResultsPrev(event)) {
			focusIndex = prevFocus();
			focusPost(focusIndex);
		}
	}}
/>

{#if !showMasonry}
	<ul class="single-column">
		{#each results.value.posts as post, index (post.id)}
			<li>
				<SingleColumnPost {post} onfullscreen={(currentTime) => onfullscreen(index, currentTime)} />
			</li>
		{/each}
	</ul>
{:else}
	<ul
		class:foldable-masonry={foldableLayout}
		class="multi-column"
		style="--nr-columns: {resultColumns.value}; "
	>
		{#each results.value.posts as post, index (post.id)}
			<MosaicPost {post} onclick={() => onfullscreen(index)} />
		{/each}
	</ul>
{/if}

{#if fullscreenIndex !== undefined}
	<FullscreenPost
		index={fullscreenIndex}
		onclose={exitFullscreen}
		{onendreached}
		startAt={fullscreenCurrentTime}
	/>
{/if}

<style>
	.single-column {
		width: 100%;
		display: flex;
		flex-direction: column;
		gap: var(--grid-gap);

		li {
			container-type: inline-size;
		}
	}

	.multi-column {
		--nr-columns: 1;
		width: 100%;
		display: grid;
		gap: var(--small-gap);
		grid-template-columns: repeat(var(--nr-columns), 1fr);
		grid-auto-rows: calc(min(var(--body-width), 100vw) / 5 / var(--nr-columns));
	}

	.foldable-masonry {
		display: block;
		columns: 2 260px;
		column-gap: var(--grid-gap);
	}

	.foldable-masonry :global(.post) {
		display: block;
		height: auto;
		break-inside: avoid;
		margin-block-end: var(--grid-gap);
	}

	.foldable-masonry :global(.post-media) {
		display: block;
		height: auto;
		aspect-ratio: auto;
	}
</style>
