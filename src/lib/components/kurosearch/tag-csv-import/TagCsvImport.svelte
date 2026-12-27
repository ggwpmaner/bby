<script lang="ts">
	import TextButton from '#lib/components/pure/button-text/TextButton.svelte';
	import { addOrReplace } from '#lib/logic/array-ops';
	import { parseTagCsv } from '#lib/logic/tag-csv';
	import { activeTags } from '#lib/store';

	let fileInput: HTMLInputElement;
	let status = $state('');
	let error = $state('');

	const importFile = async (event: Event) => {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		input.value = '';
		if (!file) {
			return;
		}

		status = '';
		error = '';
		try {
			const tags = parseTagCsv(await file.text());
			if (tags.length === 0) {
				throw new Error('CSV 中没有可导入的 tag');
			}

			tags.forEach((name) =>
				addOrReplace(activeTags.value, { name, modifier: '+', count: 0, type: 'general' })
			);
			status = `已导入 ${tags.length} 个 tag`;
		} catch (reason) {
			error = reason instanceof Error ? reason.message : 'CSV 导入失败';
			status = '';
		}
	};
</script>

<div class="csv-import">
	<input
		bind:this={fileInput}
		type="file"
		accept=".csv,text/csv"
		aria-label="从 CSV 导入 tag"
		onchange={importFile}
	/>
	<TextButton
		title="从 CSV 文件导入 tag"
		class="mixin-secondary"
		onclick={() => fileInput?.click()}
	>
		<i class="codicon codicon-file"></i>
		导入 CSV tag
	</TextButton>
	{#if status}
		<span class="status" aria-live="polite">{status}</span>
	{/if}
	{#if error}
		<span class="error" role="alert">{error}</span>
	{/if}
</div>

<style>
	.csv-import {
		display: flex;
		align-items: center;
		justify-content: center;
		flex-wrap: wrap;
		gap: var(--small-gap);
		width: 100%;
	}

	input {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
	}

	.status {
		color: var(--text-muted);
		font-size: var(--text-size-small);
	}

	.error {
		color: var(--accent-light);
		font-size: var(--text-size-small);
	}
</style>
