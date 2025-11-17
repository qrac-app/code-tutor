import { z } from "zod/v3";

export const mcpTutorialSchema = z.object({
	title: z.string(),
	description: z.string(),
	difficulty: z.enum(["beginner", "intermediate", "advanced"]),
	tags: z.array(z.string()),
	ownerId: z.string(),
	slug: z.string(),
	steps: z.array(
		z.object({
			title: z.string(),
			markdown: z.string(),
		}),
	),
});
