import { v } from "convex/values";
import { internalAction } from "../_generated/server";
import { components, internal } from "../_generated/api";
import fetchWebPageSitemap from "../../src/lib/fetchWebPageSitemap";
import fetchWebPageContentSummary from "../../src/lib/fetchWebPageContentSummary";
import createPropositionsFromBaseContent from "../../src/lib/createPropositionsFromBaseContent";
import { buildPropositionsAgent, tutorialGenerationAgent } from "./agents";
import { propositionSchema } from "../../src/buildAgents/types";
import { createThread } from "@convex-dev/agent";
import { workflow } from "../workflow";

// Create a new build agent with the given url


export const fetchSitemapAction = internalAction({
  args: { url: v.string() },
  handler: async (_ctx, args) => {
    return await fetchWebPageSitemap(args.url);
  },
});

export const fetchBaseContentAction = internalAction({
  args: { url: v.string() },
  handler: async (_ctx, args) => {
    return await fetchWebPageContentSummary(args.url);
  },
});

export const startBuildAgentAction = internalAction({
  args: { buildAgentId: v.id("buildAgents"), userId: v.string() },
  handler: async (ctx, args) => {
    const threadId = await createThread(ctx, components.agent, {
      userId: args.userId,
      title: `Build Agent for ${args.buildAgentId}`,
    });
    await workflow.start(
      ctx,
      internal.buildAgents.workflows.buildAgentWorkflow,
      { buildAgentId: args.buildAgentId, threadId },
    );
  },
})

export const getBuildPropositionsAction = buildPropositionsAgent.asObjectAction({
  schema: propositionSchema,
});

export const getBuildTutorialAction = tutorialGenerationAgent.asObjectAction({
  schema: propositionSchema,
});