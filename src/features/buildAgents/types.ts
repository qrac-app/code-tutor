import z from "zod/v4";

export const propositionsSchema = z.object({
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
					.array(z.url())
					.describe(
						"List of documentation URLs (3-10 URLs) that will be referenced to build this tutorial",
					),
			}),
		)
		.max(5)
		.describe("A list of 3-5 tutorial propositions"),
});

export const tutorialSchema = z.object({
	title: z
		.string()
		.describe("A clear, concise title (3-6 words) for the tutorial"),
	description: z
		.string()
		.describe(
			"A 2-3 sentence overview explaining what the tutorial will teach and its learning objectives",
		),
	difficulty: z
		.enum(["beginner", "intermediate", "advanced"])
		.describe("The difficulty level of the tutorial"),
	tags: z
		.array(z.string())
		.describe(
			"A list of tags that will be used to categorize the tutorial. It should be lowercase with underscore separators. Maximum 5 tags.",
		),
	steps: z
		.array(
			z.object({
				title: z
					.string()
					.describe("A clear, concise title (3-6 words) for the tutorial step"),
				markdown: z
					.string()
					.describe(
						"A well-formatted markdown content of the step that will be displayed for the user",
					),
			}),
		)
		.describe(
			"A list of steps that will be displayed for the user in his ide, e.g. Cursor. Minimum 5 steps.",
		),
});
