import { v } from "convex/values";
import { internalQuery, query } from "../_generated/server";

export const getBuildAgentInternal = internalQuery({
  args: { buildAgentId: v.id("buildAgents") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.buildAgentId);
  },
});

export const getBuildAgent = query({
  args: { buildAgentId: v.id("buildAgents") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.buildAgentId);
  },
});

export const getBuildAgents = query({
  handler: async (ctx) => {
    return await ctx.db.query("buildAgents").order("desc").collect();
  },
});