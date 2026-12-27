import { describe, expect, it } from 'vitest';
import { chunk, parseTagCsv, POST_TAG_BATCH_SIZE } from './tag-csv';

describe('tag CSV helpers', () => {
	it('reads a named tag column and removes duplicate values', () => {
		expect(parseTagCsv('name,count\ncat,10\n"blue, hair",4\nCAT,2')).toEqual(['cat', 'blue, hair']);
	});

	it('reads comma-separated tags when there is no header', () => {
		expect(parseTagCsv('cat,dog\nfox,cat')).toEqual(['cat', 'dog', 'fox']);
	});

	it('splits post requests into batches of 100 tags', () => {
		expect(
			chunk(
				Array.from({ length: 205 }, (_, index) => index),
				POST_TAG_BATCH_SIZE
			)
		).toEqual([
			Array.from({ length: 100 }, (_, index) => index),
			Array.from({ length: 100 }, (_, index) => index + 100),
			[200, 201, 202, 203, 204]
		]);
	});
});
