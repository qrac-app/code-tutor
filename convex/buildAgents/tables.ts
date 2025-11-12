import { vWorkflowId } from "@convex-dev/workflow";
import { defineTable } from "convex/server";
import { v } from "convex/values";

const propositionSchema = v.object({
	title: v.string(),
	description: v.string(),
	usedUrls: v.array(v.string()),
});
export default {
	buildAgents: defineTable({
		ownerId: v.id("users"),
		url: v.string(),
		status: v.union(
			v.literal("fetching_sitemap"),
			v.literal("fetching_base_content"),
			v.literal("creating_propositions"),
			v.literal("waiting_for_approval"),
			v.literal("generating_tutorial"),
			v.literal("completed"),
			v.literal("failed"),
		),
		sitemap: v.optional(v.array(v.string())),
		baseSummary: v.optional(v.string()),
		propositions: v.optional(v.array(propositionSchema)),
		proposition: v.optional(propositionSchema),
		selectedPropositionIndex: v.optional(v.number()),
		createdTutorial: v.optional(v.id("tutorials")),
		error: v.optional(v.string()),
		workflowId: v.optional(vWorkflowId),
	}),
};
