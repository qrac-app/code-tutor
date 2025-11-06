import { internalAction, internalMutation, internalQuery, mutation, query } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import fetchWebPageSitemap from "../src/lib/fetchWebPageSitemap";
import schema from "./schema";
import { partial } from "convex-helpers/validators";
import fetchWebPageContentSummary from "../src/lib/fetchWebPageContentSummary";
import createPropositionsFromBaseContent from "../src/lib/createPropositionsFromBaseContent";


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

export const buildAgentAction = internalAction({
  args: { buildAgentId: v.id("buildAgents") },
  handler: async (ctx, args) => {
    console.log("Starting agent action", args);
    const buildAgent = await ctx.runQuery(internal.buildAgents.getBuildAgentInternal, { buildAgentId: args.buildAgentId });
    console.log("Starting agent", buildAgent);
    let sitemaps: string[] = buildAgent?.sitemap || [];
    let baseSummary: string = buildAgent?.baseSummary || "";
    if (!buildAgent) {
      throw new Error("Build agent not found");
    }
    if (buildAgent.status === "fetching_sitemap") {
      console.log("Fetching sitemap...");
      const sitemap = await fetchWebPageSitemap(buildAgent.url);
      console.log("Sitemap fetched", sitemap);
      if (!sitemap) {
        console.log("No sitemap found");
        await ctx.runMutation(internal.buildAgents.updateBuildAgent, { buildAgentId: args.buildAgentId, status: "failed", error: "Failed to fetch sitemap" });
        return;
      }
      sitemaps = sitemap.map(url => url.loc);
      await ctx.runMutation(internal.buildAgents.updateBuildAgent, { status: "fetching_base_content", sitemap: sitemap.map(url => url.loc), buildAgentId: args.buildAgentId });
      buildAgent.status = "fetching_base_content";
    }
    if (buildAgent.status === "fetching_base_content") {
      console.log("Fetching base content...");
      baseSummary = await fetchWebPageContentSummary(buildAgent.url);
      console.log("Base content fetched", baseSummary);
      await ctx.runMutation(internal.buildAgents.updateBuildAgent, { status: "creating_propositions", baseSummary, buildAgentId: args.buildAgentId });
      buildAgent.status = "creating_propositions";
    }
    if (buildAgent.status === "creating_propositions") {
      console.log("Creating propositions...");
      const propositions = await createPropositionsFromBaseContent(baseSummary, sitemaps);
      console.log("Propositions created", propositions);
      await ctx.runMutation(internal.buildAgents.updateBuildAgent, { status: "waiting_for_approval", propositions: propositions, buildAgentId: args.buildAgentId });
    }
  },
})