import { tool } from "ai";
import z from "zod/v4";
import { fcScrapeWebsite } from "../../src/lib/firecrawl";

export const getDocumentationUrlMarkdownContentTool = tool({
  description: "Get markdown content for specified documentation url",
  inputSchema: z.object({
    url: z.url(),
  }),
  execute: async (args) => {
    const result = await fcScrapeWebsite({ url: args.url, formats: ["markdown"] });
	  return result.markdown || "";
  },
});