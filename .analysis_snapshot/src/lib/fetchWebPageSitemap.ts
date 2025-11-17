import { XMLParser } from "fast-xml-parser";

interface ParsedSitemapUrl {
	loc: string | { "#text": string };
	lastmod?: string | { "#text": string };
	changefreq?: string | { "#text": string };
	priority?: string | { "#text": string };
}

interface ParsedSitemap {
	urlset?: {
		url: ParsedSitemapUrl | ParsedSitemapUrl[];
	};
	sitemapindex?: {
		sitemap:
			| { loc: string | { "#text": string } }
			| Array<{ loc: string | { "#text": string } }>;
	};
}

type SitemapUrlEntry = {
	loc: string;
	lastmod?: string;
	changefreq?: string;
	priority?: string;
};

// Extract text content from XML elements
function getText(
	value: string | { "#text": string } | undefined,
): string | undefined {
	if (!value) return undefined;
	if (typeof value === "string") return value;
	return value["#text"];
}

// Parse a single sitemap URL (could be index or regular sitemap)
async function parseSitemapUrl(sitemapUrl: string): Promise<{
	urls: SitemapUrlEntry[];
	isIndex: boolean;
	childSitemaps?: string[];
} | null> {
	try {
		const response = await fetch(sitemapUrl, {
			headers: {
				"User-Agent":
					"Mozilla/5.0 (compatible; SitemapParser/1.0; +https://example.com/bot)",
			},
		});

		if (!response.ok) {
			return null;
		}

		const xml = await response.text();

		// Check if response is actually XML and contains sitemap structure
		if (!xml.includes("<urlset") && !xml.includes("<sitemapindex")) {
			return null;
		}

		const parser = new XMLParser({
			ignoreAttributes: true,
			textNodeName: "#text",
		});

		const parsed = parser.parse(xml) as ParsedSitemap;

		// Handle sitemap index (sitemaps that reference other sitemaps)
		if (parsed.sitemapindex?.sitemap) {
			const sitemaps = Array.isArray(parsed.sitemapindex.sitemap)
				? parsed.sitemapindex.sitemap
				: [parsed.sitemapindex.sitemap];

			const childSitemaps = sitemaps
				.map((s) => getText(s.loc))
				.filter((loc): loc is string => Boolean(loc));

			return {
				urls: [],
				isIndex: true,
				childSitemaps,
			};
		}

		// Handle regular sitemap
		if (parsed.urlset?.url) {
			const urlEntries = Array.isArray(parsed.urlset.url)
				? parsed.urlset.url
				: [parsed.urlset.url];

			return {
				urls: urlEntries.map((entry) => ({
					loc: getText(entry.loc) || "",
					lastmod: getText(entry.lastmod),
					changefreq: getText(entry.changefreq),
					priority: getText(entry.priority),
				})),
				isIndex: false,
			};
		}

		return null;
	} catch (error) {
		console.error(`Error parsing sitemap ${sitemapUrl}:`, error);
		return null;
	}
}

export default async function fetchWebPageSitemap(
	url: string,
): Promise<SitemapUrlEntry[] | null> {
	const baseUrl = new URL(url).origin;
	const sitemapUrl = `${baseUrl}/sitemap.xml`;

	// Start with the main sitemap
	const mainSitemap = await parseSitemapUrl(sitemapUrl);
	if (!mainSitemap) {
		return null;
	}

	// If it's not an index, return the URLs directly
	if (!mainSitemap.isIndex) {
		return mainSitemap.urls;
	}

	// If it's an index, recursively parse all child sitemaps
	if (!mainSitemap.childSitemaps || mainSitemap.childSitemaps.length === 0) {
		return null;
	}

	// Recursively collect all URLs from child sitemaps
	async function collectUrlsFromSitemaps(
		sitemapUrls: string[],
	): Promise<SitemapUrlEntry[]> {
		const results = await Promise.allSettled(
			sitemapUrls.map((url) => parseSitemapUrl(url)),
		);

		const allUrls: SitemapUrlEntry[] = [];
		const nestedIndexUrls: string[] = [];

		for (const result of results) {
			if (result.status === "fulfilled" && result.value) {
				const sitemap = result.value;

				if (sitemap.isIndex && sitemap.childSitemaps) {
					// Collect nested index URLs for recursive parsing
					nestedIndexUrls.push(...sitemap.childSitemaps);
				} else if (!sitemap.isIndex) {
					// Regular sitemap, add its URLs
					allUrls.push(...sitemap.urls);
				}
			}
		}

		// Recursively parse nested index sitemaps if any
		if (nestedIndexUrls.length > 0) {
			const nestedUrls = await collectUrlsFromSitemaps(nestedIndexUrls);
			allUrls.push(...nestedUrls);
		}

		return allUrls;
	}

	const allUrls = await collectUrlsFromSitemaps(mainSitemap.childSitemaps);
	return allUrls;
}
