import { fcScrapeWebsite } from "./firecrawl";

export default async function fetchWebPageContentSummary(
	url: string,
): Promise<string> {
	const result = await fcScrapeWebsite({ url, formats: ["summary"] });
	return result.summary || "";
}
