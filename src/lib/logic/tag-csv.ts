export const POST_TAG_BATCH_SIZE = 100;

const TAG_HEADER_NAMES = new Set(['tag', 'tags', 'name', 'tag_name', 'tag name']);

const parseCsvRows = (text: string): string[][] => {
	const rows: string[][] = [];
	let row: string[] = [];
	let cell = '';
	let quoted = false;

	const pushCell = () => {
		row.push(cell);
		cell = '';
	};

	const pushRow = () => {
		pushCell();
		if (row.some((value) => value.trim() !== '')) {
			rows.push(row);
		}
		row = [];
	};

	for (let index = 0; index < text.length; index += 1) {
		const character = text[index];

		if (quoted) {
			if (character === '"') {
				if (text[index + 1] === '"') {
					cell += '"';
					index += 1;
				} else {
					quoted = false;
				}
			} else {
				cell += character;
			}
			continue;
		}

		if (character === '"' && cell.trim() === '') {
			quoted = true;
		} else if (character === ',') {
			pushCell();
		} else if (character === '\n') {
			pushRow();
		} else if (character !== '\r') {
			cell += character;
		}
	}

	if (cell !== '' || row.length > 0) {
		pushRow();
	}

	return rows;
};

const cleanTag = (value: string) => value.replace(/^\uFEFF/, '').trim();

export const parseTagCsv = (text: string): string[] => {
	const rows = parseCsvRows(text);
	if (rows.length === 0) {
		return [];
	}

	const headerIndex = rows[0].findIndex((value) =>
		TAG_HEADER_NAMES.has(cleanTag(value).toLowerCase())
	);
	const values =
		headerIndex >= 0 ? rows.slice(1).map((row) => row[headerIndex] ?? '') : rows.flat();

	const uniqueTags: string[] = [];
	const seen = new Set<string>();
	for (const rawValue of values) {
		const tag = cleanTag(rawValue);
		if (!tag) {
			continue;
		}
		const key = tag.toLowerCase();
		if (!seen.has(key)) {
			seen.add(key);
			uniqueTags.push(tag);
		}
	}

	return uniqueTags;
};

export const chunk = <T>(items: T[], size: number): T[][] => {
	if (!Number.isInteger(size) || size <= 0) {
		throw new Error('Chunk size must be a positive integer');
	}

	const chunks: T[][] = [];
	for (let index = 0; index < items.length; index += size) {
		chunks.push(items.slice(index, index + size));
	}
	return chunks;
};
