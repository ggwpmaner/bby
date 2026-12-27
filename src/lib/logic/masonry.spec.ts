import { describe, expect, it } from 'vitest';
import { arrangeMasonry, getAutomaticColumnCount } from './masonry';

describe('responsive masonry', () => {
	it('enables multiple columns below the old 1000px breakpoint', () => {
		expect([390, 540, 560, 720, 900, 1200, 1800].map(getAutomaticColumnCount)).toEqual([
			1, 1, 2, 2, 3, 4, 6
		]);
	});

	it('puts the next post in the shortest column', () => {
		const posts = [3, 1, 1, 2, 1].map((height, id) => ({ id, width: 1, height }));
		expect(arrangeMasonry(posts, 2).map((column) => column.map(({ index }) => index))).toEqual([
			[0, 4],
			[1, 2, 3]
		]);
	});

	it('keeps existing posts in place when another page is appended', () => {
		const posts = [2, 1, 3, 1, 2, 1].map((height, id) => ({ id, width: 1, height }));
		const before = arrangeMasonry(posts.slice(0, 4), 2);
		const after = arrangeMasonry(posts, 2);
		before.forEach((column, index) => {
			expect(after[index].slice(0, column.length)).toEqual(column);
		});
	});
});
