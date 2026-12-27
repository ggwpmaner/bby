// Use CSS content pixels, so layout also updates when an iOS WebView changes size.
export const getAutomaticColumnCount = (width: number) =>
	width >= 560 ? Math.min(6, Math.max(2, Math.floor(width / 260))) : 1;

export const arrangeMasonry = <T extends { width: number; height: number }>(
	posts: readonly T[],
	columnCount: number
) => {
	const columns: { post: T; index: number }[][] = Array.from({ length: columnCount }, () => []);
	const heights = Array<number>(columnCount).fill(0);
	posts.forEach((post, index) => {
		const column = heights.indexOf(Math.min(...heights));
		columns[column].push({ post, index });
		const ratio = post.width > 0 && post.height > 0 ? post.height / post.width : 1;
		heights[column] += ratio + 0.05;
	});
	return columns;
};
