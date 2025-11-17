import { defineTable } from "convex/server";
import { v } from "convex/values";

export default {
	tutorials: defineTable({
		ownerId: v.optional(v.string()),
		slug: v.string(),
		title: v.string(),
		description: v.string(),
		difficulty: v.optional(
			v.union(
				v.literal("beginner"),
				v.literal("intermediate"),
				v.literal("advanced"),
			),
		),
		tags: v.optional(v.array(v.string())),
		steps: v.optional(
			v.array(
				v.object({
					title: v.string(),
					markdown: v.string(),
				}),
			),
		),
		published: v.optional(v.boolean()),
	})
		.index("slug", ["slug"])
		.index("ownerId", ["ownerId"])
		.index("published", ["published"]),
};
