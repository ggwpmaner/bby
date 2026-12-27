import { getPage, getCount, getPostsUrl } from './api-client/ApiClient';
import { chunk, POST_TAG_BATCH_SIZE } from './tag-csv';
import { serializeSearch } from './tag-serialization';

export class SearchBuilder {
	pid: number;
	tags: kurosearch.ModifiedTag[];
	supertags: kurosearch.Supertag[];
	blockedContent: kurosearch.BlockingGroup[];
	sortProperty: kurosearch.SortProperty;
	sortDirection: kurosearch.SortDirection;
	scoreValue: number;
	rating: kurosearch.Rating;
	scoreComparator: kurosearch.ScoreComparator;

	// cached for performance
	tagString: string | undefined;
	tagStrings: string[] | undefined;

	// user
	apiKey: string;
	userId: string;

	constructor() {
		this.pid = 0;
		this.tags = [];
		this.supertags = [];
		this.blockedContent = [];
		this.sortProperty = 'id';
		this.sortDirection = 'desc';
		this.scoreValue = 0;
		this.rating = 'all';
		this.scoreComparator = '>=';
		this.apiKey = '';
		this.userId = '';
	}

	withPid(pid: number) {
		this.pid = pid;
		return this;
	}

	withTags(tags: kurosearch.ModifiedTag[]) {
		this.tags = tags;
		return this;
	}

	withSupertags(supertags: kurosearch.Supertag[]) {
		this.supertags = supertags;
		return this;
	}

	withSortProperty(sortProperty: kurosearch.SortProperty) {
		this.sortProperty = sortProperty;
		return this;
	}

	withSortDirection(sortDirection: kurosearch.SortDirection) {
		this.sortDirection = sortDirection;
		return this;
	}

	withScoreValue(scoreValue: number) {
		this.scoreValue = scoreValue;
		return this;
	}

	withScoreComparator(scoreComparator: kurosearch.ScoreComparator) {
		this.scoreComparator = scoreComparator;
		return this;
	}

	withRating(rating: kurosearch.Rating) {
		this.rating = rating;
		return this;
	}

	withBlockedContent(blockedContent: Record<kurosearch.BlockingGroup, boolean>) {
		this.blockedContent = Object.entries(blockedContent)
			.filter(([_, value]) => value)
			.map(([key, _]) => key as kurosearch.BlockingGroup);
		return this;
	}

	withApiKey(apiKey: string) {
		this.apiKey = apiKey || '';
		return this;
	}

	withUserId(userId: string) {
		this.userId = userId || '';
		return this;
	}

	async getPageAndCount() {
		this.tagString = serializeSearch(
			this.tags,
			this.sortProperty,
			this.sortDirection,
			this.scoreValue,
			this.rating,
			this.scoreComparator,
			this.blockedContent,
			this.supertags
		);
		return Promise.all([this.getPage(), this.getCount()]);
	}

	async getPage() {
		const pages: kurosearch.Post[] = [];
		for (const tagString of this.getTagStrings()) {
			pages.push(...(await getPage(this.pid, tagString, this.apiKey, this.userId)));
		}

		return [...new Map(pages.map((post) => [post.id, post])).values()];
	}

	async getCount() {
		const counts: number[] = [];
		for (const tagString of this.getTagStrings()) {
			counts.push(await getCount(tagString, this.apiKey, this.userId));
		}

		return counts.reduce((total, count) => total + count, 0);
	}

	getQuery() {
		return getPostsUrl(0, this.getTagStrings()[0], this.apiKey, this.userId);
	}

	private getTagStrings() {
		if (this.tagStrings !== undefined) {
			return this.tagStrings;
		}

		const tagBatches = chunk(this.tags, POST_TAG_BATCH_SIZE);
		const batches = tagBatches.length > 0 ? tagBatches : [[]];
		this.tagStrings = batches.map((batch) =>
			serializeSearch(
				batch,
				this.sortProperty,
				this.sortDirection,
				this.scoreValue,
				this.rating,
				this.scoreComparator,
				this.blockedContent,
				this.supertags
			)
		);
		this.tagString = this.tagStrings[0];
		return this.tagStrings;
	}
}
