import Firecrawl from "@mendable/firecrawl-js";

export default async function fetchWebPageContentSummary(
	url: string,
): Promise<string> {
	const firecrawl = new Firecrawl({ apiKey: process.env.FIRECRAWL_API_KEY });

	// Scrape a website:
	const scrapeResult = await firecrawl.scrape(url, { formats: ["summary"] });
	return scrapeResult.summary || "";
}
