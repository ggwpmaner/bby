import { expect, test } from '@playwright/test';
import { getAutomaticColumnCount } from '../src/lib/logic/masonry';

const heights = [360, 180, 280, 210, 320, 160, 240, 300, 190, 270, 330, 200];
const posts = heights.map((height, index) => ({
	id: index + 1,
	width: 240,
	height,
	sample_width: 240,
	sample_height: height,
	sample_url: `http://127.0.0.1:4173/__fixture__/${index}.jpg`,
	preview_url: `http://127.0.0.1:4173/__fixture__/${index}.jpg`,
	file_url: `http://127.0.0.1:4173/__fixture__/${index}.jpg`,
	tags: 'landscape',
	rating: 's',
	score: index + 1,
	change: 1,
	comment_count: 0,
	status: 'active',
	source: ''
}));

test.beforeEach(async ({ page }) => {
	await page.addInitScript(() => {
		localStorage.setItem('kurosearch:cookies-accepted', 'true');
		localStorage.setItem('kurosearch:page-navigation-enabled', 'true');
		localStorage.setItem('kurosearch:result-columns', '1');
		localStorage.setItem('kurosearch:wide-layout-enabled', 'false');
	});
	await page.route('**/*', async (route) => {
		const url = new URL(route.request().url());
		if (url.pathname === '/posts') {
			await route.fulfill({ json: posts });
		} else if (url.pathname === '/count') {
			await route.fulfill({ contentType: 'text/xml', body: '<posts count="12" />' });
		} else if (url.pathname.startsWith('/__fixture__/')) {
			const index = Number(url.pathname.split('/').pop()!.replace('.jpg', ''));
			await route.fulfill({
				contentType: 'image/svg+xml',
				body: `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="${heights[index]}"><rect width="100%" height="100%" fill="hsl(${index * 29},35%,35%)"/><text x="24" y="48" fill="white" font-size="28">${index + 1}</text></svg>`
			});
		} else if (url.hostname === '127.0.0.1') {
			await route.continue();
		} else {
			await route.abort();
		}
	});
});

test('folding, unfolding and rotation use the full width and retain image proportions', async ({
	page
}) => {
	await page.goto('/');
	await expect(page.locator('#results .post')).toHaveCount(posts.length);
	for (const width of [390, 540, 600, 720, 820, 900, 1200, 1800, 720, 390]) {
		await page.setViewportSize({ width, height: 900 });
		await expect
			.poll(async () => {
				const box = await page.locator('.post-list').boundingBox();
				const expectedColumns = getAutomaticColumnCount(box!.width);
				return page
					.locator('.tablet-grid')
					.count()
					.then((gridCount) => {
						if (expectedColumns <= 1) return gridCount === 0;
						return page
							.locator('.tablet-grid')
							.evaluate(
								(grid, columns) =>
									getComputedStyle(grid).gridTemplateColumns.split(' ').length === columns,
								expectedColumns
							);
					});
			})
			.toBe(true);
		const layout = await page.evaluate(() => ({
			width: innerWidth,
			documentWidth: document.documentElement.scrollWidth,
			mainWidth: document.querySelector('main')!.getBoundingClientRect().width,
			posts: [...document.querySelectorAll<HTMLElement>('.natural-size')].map((post) => {
				const img = post.querySelector('img')!;
				const box = img.getBoundingClientRect();
				const badge = post.querySelector('.score')!.getBoundingClientRect();
				return {
					ratio: box.width / box.height,
					expected: parseFloat(img.style.aspectRatio),
					bottom: box.bottom,
					badgeBottom: badge.bottom
				};
			})
		}));
		expect(layout.documentWidth).toBeLessThanOrEqual(layout.width);
		expect(layout.mainWidth).toBeGreaterThan(width - 32);
		for (const post of layout.posts) {
			expect(Math.abs(post.ratio - post.expected)).toBeLessThan(0.01);
			expect(Math.abs(post.bottom - post.badgeBottom)).toBeLessThan(1);
		}
	}
	await page.setViewportSize({ width: 720, height: 1000 });
	await expect(page.locator('.tablet-grid')).toHaveCount(1);
	await expect(page.locator('.tablet-grid > li')).toHaveCount(posts.length);
	const order = await page
		.locator('.tablet-grid > li .post')
		.evaluateAll((items) => items.map((item) => Number(item.id.replace('post_', ''))));
	expect(order).toEqual(posts.map((post) => post.id));
	await page.locator('#results').scrollIntoViewIfNeeded();
	await page.screenshot({ path: 'test-results/unfolded-720.png' });
});

test('the packaged icon font loads and contains every referenced icon', async ({ page }) => {
	const missingAssets: string[] = [];
	page.on('response', (response) => {
		if (response.url().includes('/font/') && response.status() !== 200)
			missingAssets.push(response.url());
	});
	await page.goto('/');
	const font = await page.evaluate(async () => {
		const faces = await document.fonts.load('16px codicon', '\uec50\uec25\uea6d');
		await document.fonts.ready;
		return {
			loaded: faces.length,
			available: document.fonts.check('16px codicon', '\uec50\uec25\uea6d')
		};
	});
	expect(font).toEqual({ loaded: 1, available: true });
	expect(missingAssets).toEqual([]);
	const response = await page.request.get('/font/codicon.ttf');
	expect(response.ok()).toBe(true);
	const fontBytes = await response.body();
	// Verify the TrueType cmap, including the newer search-sparkle and share icons.
	const tableCount = fontBytes.readUInt16BE(4);
	let cmapOffset = 0;
	for (let index = 0; index < tableCount; index++) {
		const record = 12 + index * 16;
		if (fontBytes.toString('ascii', record, record + 4) === 'cmap')
			cmapOffset = fontBytes.readUInt32BE(record + 8);
	}
	expect(cmapOffset).toBeGreaterThan(0);
	const fs = await import('node:fs/promises');
	const css = await fs.readFile('src/lib/components/kurosearch/layout-common/codicon.css', 'utf8');
	const codepoints = [...css.matchAll(/content:\s*'\\([a-f0-9]+)'/g)].map((match) =>
		parseInt(match[1], 16)
	);
	for (const codepoint of codepoints) {
		let glyph = 0;
		for (let index = 0; index < fontBytes.readUInt16BE(cmapOffset + 2); index++) {
			const offset = cmapOffset + fontBytes.readUInt32BE(cmapOffset + 4 + index * 8 + 4);
			if (fontBytes.readUInt16BE(offset) !== 4) continue;
			const segments = fontBytes.readUInt16BE(offset + 6) / 2;
			for (let segment = 0; segment < segments; segment++) {
				const end = fontBytes.readUInt16BE(offset + 14 + segment * 2);
				const start = fontBytes.readUInt16BE(offset + 16 + segments * 2 + segment * 2);
				if (codepoint < start || codepoint > end) continue;
				const delta = fontBytes.readInt16BE(offset + 16 + segments * 4 + segment * 2);
				const rangePosition = offset + 16 + segments * 6 + segment * 2;
				const range = fontBytes.readUInt16BE(rangePosition);
				if (range === 0) glyph = (codepoint + delta) & 0xffff;
				else {
					const raw = fontBytes.readUInt16BE(rangePosition + range + (codepoint - start) * 2);
					glyph = raw ? (raw + delta) & 0xffff : 0;
				}
			}
		}
		expect(glyph, `missing icon U+${codepoint.toString(16)}`).toBeGreaterThan(0);
	}
	expect(codepoints).toHaveLength(48);
});
