import { internalAction, internalMutation, internalQuery, mutation, query } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import fetchWebPageSitemap from "../src/lib/fetchWebPageSitemap";
import schema from "./schema";
import { partial } from "convex-helpers/validators";
import fetchWebPageContentSummary from "../src/lib/fetchWebPageContentSummary";


// Create a new build agent with the given url
export const createBuildAgent = mutation({
  args: { url: v.string() },
  handler: async (ctx, args) => {
    const newBuildAgentId = await ctx.db.insert("buildAgents", { url: args.url, status: "fetching_sitemap" });

    await ctx.scheduler.runAfter(0, internal.buildAgents.buildAgentAction, {
      buildAgentId: newBuildAgentId,
    });
    return newBuildAgentId;
  },
});

export const getBuildAgent = internalQuery({
  args: { buildAgentId: v.id("buildAgents") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.buildAgentId);
  },
});

export const updateBuildAgent = internalMutation({
  args: {...partial(schema.tables.buildAgents.validator.fields), buildAgentId: v.id("buildAgents")},
  handler: async (ctx, args) => {
    await ctx.db.patch(args.buildAgentId, args);
  },
});

export const buildAgentAction = internalAction({
  args: { buildAgentId: v.id("buildAgents") },
  handler: async (ctx, args) => {
    const buildAgent = await ctx.runQuery(internal.buildAgents.getBuildAgent, { buildAgentId: args.buildAgentId });
    let sitemaps: string[] = buildAgent?.sitemap || [];
    let baseSummary: string = buildAgent?.baseSummary || "";
    if (!buildAgent) {
      throw new Error("Build agent not found");
    }
    if (buildAgent.status === "fetching_sitemap") {
      const sitemap = await fetchWebPageSitemap(buildAgent.url);
      if (!sitemap) {
        await ctx.runMutation(internal.buildAgents.updateBuildAgent, { buildAgentId: args.buildAgentId, status: "failed", error: "Failed to fetch sitemap" });
        return;
      }
      sitemaps = sitemap.map(url => url.loc);
      await ctx.runMutation(internal.buildAgents.updateBuildAgent, { status: "fetching_base_content", sitemap: sitemap.map(url => url.loc), buildAgentId: args.buildAgentId });
    }
    if (buildAgent.status === "fetching_base_content") {
      baseSummary = await fetchWebPageContentSummary(buildAgent.url);
      await ctx.runMutation(internal.buildAgents.updateBuildAgent, { status: "creating_propositions", baseSummary, buildAgentId: args.buildAgentId });
    }
    if (buildAgent.status === "creating_propositions") {
      const propositions = await createPropositionsFromBaseContent(baseSummary, sitemaps);
      await ctx.runMutation(internal.buildAgents.updateBuildAgent, { propositions: propositions, buildAgentId: args.buildAgentId });
    }
  },
})