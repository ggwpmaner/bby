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
	import { getAutomaticColumnCount } from '#lib/logic/masonry';

	interface Props {
		onsortfilterupdate?: () => void;
		onendreached: () => void;
	}

	let { onendreached }: Props = $props();

	let focusIndex = $state<number | undefined>(undefined);
	let fullscreenIndex = $state<undefined | number>(undefined);
	let fullscreenCurrentTime = $state<undefined | number>(undefined);
	let container: HTMLDivElement;
	let containerWidth = $state(0);

	onMount(() => {
		const observer = new ResizeObserver(([entry]) => {
			containerWidth = entry.contentRect.width;
		});
		observer.observe(container);
		return () => observer.disconnect();
	});

	let automaticColumns = $derived(getAutomaticColumnCount(containerWidth));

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
		const post = results.value.posts[index];
		if (!post) return;
		const postElement = document.getElementById(getPostId(post.id));
		if (!postElement) return;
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

<div class="post-list" bind:this={container}>
	{#if automaticColumns > 1}
		<!-- Row-major grid matches a tablet held horizontally; no vertical masonry reordering. -->
		<ul class="tablet-grid" style="--nr-columns: {automaticColumns}">
			{#each results.value.posts as post, index (post.id)}
				<li>
					<MosaicPost {post} naturalSize onclick={() => onfullscreen(index)} />
				</li>
			{/each}
		</ul>
	{:else if resultColumns.value <= 1}
		<ul class="single-column">
			{#each results.value.posts as post, index (post.id)}
				<li>
					<SingleColumnPost
						{post}
						onfullscreen={(currentTime) => onfullscreen(index, currentTime)}
					/>
				</li>
			{/each}
		</ul>
	{:else}
		<ul class="multi-column" style="--nr-columns: {resultColumns.value}">
			{#each results.value.posts as post, index (post.id)}
				<MosaicPost {post} onclick={() => onfullscreen(index)} />
			{/each}
		</ul>
	{/if}
</div>

{#if fullscreenIndex !== undefined}
	<FullscreenPost
		index={fullscreenIndex}
		onclose={exitFullscreen}
		{onendreached}
		startAt={fullscreenCurrentTime}
	/>
{/if}

<style>
	.post-list {
		width: 100%;
		min-width: 0;
	}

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

	.tablet-grid {
		display: grid;
		grid-template-columns: repeat(var(--nr-columns), minmax(0, 1fr));
		align-items: start;
		gap: var(--small-gap);
	}

	.tablet-grid > li {
		min-width: 0;
		align-self: start;
	}

	.tablet-grid :global(.post),
	.tablet-grid :global(.natural-size) {
		width: 100%;
		min-width: 0;
	}

	.tablet-grid :global(.post-media) {
		max-width: 100%;
	}
</style>
