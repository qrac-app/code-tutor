import { v } from "convex/values";
import type { Doc } from "../_generated/dataModel";
import { query } from "../_generated/server";
import { getMcpAuthSession } from "./utils";

export const getMcpTutorial = query({
	args: { slug: v.string() },
	handler: async (ctx, args): Promise<Doc<"tutorials"> | null> => {
		const result = await ctx.db
			.query("tutorials")
			.filter((q) => q.eq(q.field("slug"), args.slug))
			.first();
		return result;
	},
});

export const getTutorialById = query({
	args: { tutorialId: v.id("tutorials") },
	handler: async (ctx, args): Promise<Doc<"tutorials"> | null> => {
		return await ctx.db.get(args.tutorialId);
	},
});

export const getTutorialSession = query({
	args: { sessionId: v.string() },
	handler: async (ctx, args): Promise<Doc<"tutorialSessions"> | null> => {
		const authSession = await getMcpAuthSession(ctx, args.sessionId);

		if (!authSession?.userId) {
			throw new Error("Unauthorized: Invalid or expired session");
		}

		const session = await ctx.db
			.query("tutorialSessions")
			.withIndex("sessionId", (q) => q.eq("sessionId", args.sessionId))
			.first();

		// Verify the session belongs to the authenticated user
		if (session && session.userId !== authSession.userId) {
			throw new Error("Unauthorized: Session does not belong to user");
		}

		return session;
	},
});

export const getSessionTutorialHistory = query({
	args: { sessionId: v.string() },
	handler: async (ctx, args): Promise<Doc<"tutorialProgress">[]> => {
		const authSession = await getMcpAuthSession(ctx, args.sessionId);
		if (!authSession?.userId) {
			throw new Error("Unauthorized: Invalid or expired session");
		}

		const history = await ctx.db
			.query("tutorialProgress")
			.withIndex("sessionId", (q) => q.eq("sessionId", args.sessionId))
			.collect();

		return history.filter((record) => record.userId === authSession.userId);
	},
});
