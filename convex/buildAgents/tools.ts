import { createTool } from "@convex-dev/agent";
import z from "zod/v4";
import { fcScrapeWebsite } from "../../src/lib/firecrawl";

export const getDocumentationUrlMarkdownContentTool = createTool({
	description:
		"REQUIRED: Fetches and returns the full markdown content from a documentation URL. You MUST call this tool for EVERY documentation URL provided before generating the tutorial. Without this content, you cannot create an accurate tutorial. Call this tool once per URL.",
	args: z.object({
		url: z
			.string()
			.url()
			.describe(
				"The documentation URL to fetch content from. This is REQUIRED - you must fetch documentation before generating tutorials.",
			),
	}),
	handler: async (_ctx, args): Promise<string> => {
		const result = await fcScrapeWebsite({
			url: args.url,
			formats: ["markdown"],
		});
		return result.markdown || "";
	},
});
