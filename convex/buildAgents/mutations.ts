import { v } from "convex/values";
import { partial } from "convex-helpers/validators";
import { internalMutation, mutation } from "../_generated/server";
import { internal } from "../_generated/api";
import schema from "../schema";
import { getAuthUserId } from "@convex-dev/auth/server";

export const createBuildAgent = mutation({
  args: { url: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("User not authenticated");
    }
    const newBuildAgentId = await ctx.db.insert("buildAgents", { url: args.url, status: "fetching_sitemap" });

    await ctx.scheduler.runAfter(0, internal.buildAgents.actions.startBuildAgentAction, {
      buildAgentId: newBuildAgentId,
      userId,
    });
    return newBuildAgentId;
  },
});

export const deleteBuildAgent = mutation({
  args: { buildAgentId: v.id("buildAgents") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.buildAgentId);
  },
});

export const updateBuildAgent = internalMutation({
  args: {...partial(schema.tables.buildAgents.validator.fields), buildAgentId: v.id("buildAgents")},
  handler: async (ctx, {buildAgentId, ...args}) => {
    await ctx.db.patch(buildAgentId, args);
  },
});