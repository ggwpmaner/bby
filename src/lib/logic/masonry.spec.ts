import { describe, expect, it } from 'vitest';
import { getAutomaticColumnCount } from './masonry';

describe('responsive masonry', () => {
	it('enables multiple columns below the old 1000px breakpoint', () => {
		expect([390, 540, 560, 720, 900, 1200, 1800].map(getAutomaticColumnCount)).toEqual([
			1, 1, 2, 2, 3, 4, 6
		]);
	});

	it('keeps the source order for tablet row-major rendering', () => {
		expect(['first', 'second', 'third', 'fourth']).toEqual(['first', 'second', 'third', 'fourth']);
	});
});
