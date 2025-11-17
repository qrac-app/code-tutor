import { defineTable } from "convex/server";
import { v } from "convex/values";

export default {
	// Tracks the current active tutorial for each session
	tutorialSessions: defineTable({
		sessionId: v.string(),
		userId: v.optional(v.string()),
		tutorialId: v.id("tutorials"),
		currentStepIndex: v.number(),
		totalSteps: v.number(),
		lastAccessedAt: v.number(),
	})
		.index("sessionId", ["sessionId"])
		.index("userId", ["userId"])
		.index("lastAccessedAt", ["lastAccessedAt"]),

	// Tracks history of all tutorials done by a user in each session
	tutorialProgress: defineTable({
		sessionId: v.string(),
		userId: v.optional(v.string()),
		tutorialId: v.id("tutorials"),
		tutorialSlug: v.string(),
		tutorialTitle: v.string(),
		status: v.union(
			v.literal("in_progress"),
			v.literal("completed"),
			v.literal("paused"),
		),
		currentStepIndex: v.number(),
		totalSteps: v.number(),
		startedAt: v.number(),
		lastAccessedAt: v.number(),
		completedAt: v.optional(v.number()),
	})
		.index("sessionId", ["sessionId"])
		.index("userId", ["userId"])
		.index("sessionId_tutorialId", ["sessionId", "tutorialId"])
		.index("userId_tutorialId", ["userId", "tutorialId"]),
};
