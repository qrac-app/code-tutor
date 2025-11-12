import { v } from "convex/values";
import { action, internalAction } from "../_generated/server";
import { components, internal } from "../_generated/api";
import fetchWebPageSitemap from "../../src/lib/fetchWebPageSitemap";
import fetchWebPageContentSummary from "../../src/lib/fetchWebPageContentSummary";
import { buildPropositionsAgent, tutorialGenerationAgent } from "./agents";
import { createThread } from "@convex-dev/agent";
import { workflow } from "../workflow";
import {
	propositionsSchema,
	tutorialSchema,
} from "../../src/features/buildAgents/types";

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
	args: {
		buildAgentId: v.id("buildAgents"),
		userId: v.id("users"),
		url: v.string(),
	},
	handler: async (ctx, args) => {
		const threadId = await createThread(ctx, components.agent, {
			userId: args.userId,
			title: `Build Agent for ${args.buildAgentId}`,
		});
		await workflow.start(
			ctx,
			internal.buildAgents.workflows.buildAgentWorkflow,
			{
				buildAgentId: args.buildAgentId,
				threadId,
				url: args.url,
				userId: args.userId,
			},
			{
				onComplete:
					internal.buildAgents.mutations.handleBuildAgentOnCompleteInternal,
				context: { buildAgentId: args.buildAgentId },
			},
		);
	},
});

export const getBuildPropositionsAction = buildPropositionsAgent.asObjectAction(
	{
		schema: propositionsSchema,
	},
);

export const getBuildTutorialAction = tutorialGenerationAgent.asObjectAction({
	schema: tutorialSchema,
});
