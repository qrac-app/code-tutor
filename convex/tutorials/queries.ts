import { v } from "convex/values";
import type { Doc } from "../_generated/dataModel";
import { query } from "../_generated/server";

export const getTutorials = query({
	handler: async (ctx): Promise<Doc<"tutorials">[]> => {
		return await ctx.db
			.query("tutorials")
			.filter((q) => q.eq(q.field("published"), true))
			.collect();
	},
});

export const getTutorial = query({
	args: { tutorialId: v.id("tutorials") },
	handler: async (ctx, args): Promise<Doc<"tutorials"> | null> => {
		return await ctx.db.get(args.tutorialId);
	},
});

export const getMyTutorials = query({
	handler: async (ctx): Promise<Doc<"tutorials">[]> => {
		const identity = await ctx.auth.getUserIdentity();
		if (!identity) {
			return [];
		}
		return await ctx.db
			.query("tutorials")
			.filter((q) => q.eq(q.field("ownerId"), identity.subject))
			.order("desc")
			.collect();
	},
});
