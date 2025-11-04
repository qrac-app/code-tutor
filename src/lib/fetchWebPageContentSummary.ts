import { fcScrapeWebsite } from "./firecrawl";

export default async function fetchWebPageContentSummary(
	url: string,
): Promise<string> {
	console.log("DUPA", { apiKey: process.env.FIRECRAWL_API_KEY });
	const result = await fcScrapeWebsite({ url, formats: ["summary"] });
	return result.summary || "";
}
