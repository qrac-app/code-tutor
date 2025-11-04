import axios from "axios";

interface FirecrawlScrapeRequest {
	url: string;
	formats?: string[];
	onlyMainContent?: boolean;
	includeTags?: string[];
	excludeTags?: string[];
	maxAge?: number;
	headers?: Record<string, string>;
	waitFor?: number;
	mobile?: boolean;
	skipTlsVerification?: boolean;
	timeout?: number;
	removeBase64Images?: boolean;
}

interface FirecrawlScrapeResponse {
	markdown?: string;
	summary?: string;
	html?: string;
	metadata?: Record<string, unknown>;
}

export async function fcScrapeWebsite(
	config: FirecrawlScrapeRequest,
): Promise<FirecrawlScrapeResponse> {
	const url = "https://api.firecrawl.dev/v2/scrape";

	try {
    console.log("Scraping website with config:", process.env.FIRECRAWL_API_KEY);
		const response = await axios.post(url, config, {
			headers: {
				Authorization: `Bearer ${process.env.FIRECRAWL_API_KEY}`,
				"Content-Type": "application/json",
			},
		});

		if (!response.data.success) {
			throw new Error(response.data.error);
		}

		return response.data.data as FirecrawlScrapeResponse;
	} catch (error) {
		if (axios.isAxiosError(error)) {
			console.error(
				"Firecrawl API error:",
				error.response?.data || error.message,
			);
		} else {
			console.error("Unexpected error:", error);
		}
		throw error;
	}
}
