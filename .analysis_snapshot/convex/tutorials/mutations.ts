import { v } from "convex/values";
import { partial } from "convex-helpers/validators";
import { internalMutation, mutation } from "../_generated/server";
import schema from "../schema";

export const createTutorial = mutation({
	args: { ...schema.tables.tutorials.validator.fields },
	handler: async (ctx, args) => {
		const identity = await ctx.auth.getUserIdentity();
		return await ctx.db.insert("tutorials", {
			...args,
			ownerId: (identity?.userId as string) || undefined,
		});
	},
});

export const updateTutorial = mutation({
	args: {
		...partial(schema.tables.tutorials.validator.fields),
		tutorialId: v.id("tutorials"),
	},
	handler: async (ctx, { tutorialId, ...args }) => {
		return await ctx.db.patch(tutorialId, args);
	},
});

export const createTutorialInternal = internalMutation({
	args: { ...schema.tables.tutorials.validator.fields },
	handler: async (ctx, args) => {
		return await ctx.db.insert("tutorials", { ...args });
	},
});

export const updateTutorialInternal = internalMutation({
	args: {
		...partial(schema.tables.tutorials.validator.fields),
		tutorialId: v.id("tutorials"),
	},
	handler: async (ctx, { tutorialId, ...args }) => {
		return await ctx.db.patch(tutorialId, args);
	},
});
