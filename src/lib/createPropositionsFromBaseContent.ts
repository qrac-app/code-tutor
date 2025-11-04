import { openai } from "@ai-sdk/openai";
import { generateObject } from "ai";
import z from "zod/v3";

const propositionSchema = z.object({
	propositions: z
		.array(
			z.object({
				title: z
					.string()
					.describe(
						"A clear, concise title (5-10 words) for the tutorial topic",
					),
				description: z
					.string()
					.describe(
						"A 2-3 sentence overview explaining what the tutorial will teach and its learning objectives",
					),
				usedUrls: z
					.array(z.string().url())
					.describe(
						"List of documentation URLs (3-10 URLs) that will be referenced to build this tutorial",
					),
			}),
		)
		.max(5)
		.describe("A list of 3-5 tutorial propositions"),
});

export type TutorialProposition = z.infer<
	typeof propositionSchema
>["propositions"][number];

export default async function createPropositionsFromBaseContent(
	baseSummary: string,
	sitemaps: string[],
): Promise<TutorialProposition[]> {
	const result = await generateObject({
		model: openai("gpt-4o"),
		messages: [
			{
				role: "system",
				content: `You are an expert coding tutorial architect specializing in creating structured learning paths from documentation.

Your task is to analyze documentation and create 3-5 tutorial propositions that:
- Progress from beginner to intermediate concepts
- Are practical and hands-on (users will build something)
- Cover essential features and common use cases
- Reference specific documentation pages for detailed content
- Are appropriately scoped (completable in 30-60 minutes)

Guidelines:
- Each tutorial should have a clear learning outcome
- Titles should be action-oriented (e.g., "Build a...", "Create a...", "Implement...")
- Select URLs that provide comprehensive coverage of the topic
- Ensure propositions don't significantly overlap
- Match the language and tone of the base summary`,
			},
			{
				role: "user",
				content: `Based on the following documentation overview and available pages, create 3-5 tutorial propositions:

## Documentation Summary
${baseSummary}

## Available Documentation URLs
${sitemaps.map((url, i) => `${i + 1}. ${url}`).join("\n")}

Create propositions that would help developers learn this technology effectively through hands-on practice.`,
			},
		],
		schema: propositionSchema,
	});

	return result.object.propositions;
}
