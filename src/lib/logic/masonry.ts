// Use CSS content pixels, so layout also updates when an iOS WebView changes size.
export const getAutomaticColumnCount = (width: number) =>
	width >= 560 ? Math.min(6, Math.max(2, Math.floor(width / 260))) : 1;
