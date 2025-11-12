import type { OpenAIResponsesProviderOptions } from "@ai-sdk/openai";
import { v } from "convex/values";
import {
	propositionsSchema,
	tutorialSchema,
} from "../../src/features/buildAgents/types";
import fetchWebPageContentSummary from "../../src/lib/fetchWebPageContentSummary";
import fetchWebPageSitemap from "../../src/lib/fetchWebPageSitemap";
import { internal } from "../_generated/api";
import { internalAction } from "../_generated/server";
import { workflow } from "../workflow";
import { buildPropositionsAgent, tutorialGenerationAgent } from "./agents";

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
		userId: v.string(),
		url: v.string(),
	},
	handler: async (ctx, args) => {
		await workflow.start(
			ctx,
			internal.buildAgents.workflows.buildAgentWorkflow,
			{
				buildAgentId: args.buildAgentId,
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

export const startRecreateBuildAgentAction = internalAction({
	args: {
		buildAgentId: v.id("buildAgents"),
		userId: v.string(),
		tutorialId: v.id("tutorials"),
		proposition: v.object({
			title: v.string(),
			description: v.string(),
			usedUrls: v.array(v.string()),
		}),
	},
	handler: async (ctx, args) => {
		await workflow.start(
			ctx,
			internal.buildAgents.workflows.recreateBuildAgentWorkflow,
			{
				tutorialId: args.tutorialId,
				buildAgentId: args.buildAgentId,
				proposition: args.proposition,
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

export const getBuildTutorialAction = tutorialGenerationAgent.asTextAction({
	// providerOptions: {
	// 	openai: {
	// 		reasoningEffort: "minimal",
	// 	} satisfies OpenAIResponsesProviderOptions,
	// },
});
