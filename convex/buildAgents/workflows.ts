import { components } from "../_generated/api";
import slugify from "slugify";

import { v } from "convex/values";
import { workflow } from "../workflow";
import { internal } from "../_generated/api";
import { saveMessage } from "@convex-dev/agent";
import { TutorialProposition } from "../../src/lib/createPropositionsFromBaseContent";
import { createSlug } from "../../src/lib/utils";

export const buildAgentWorkflow = workflow.define({
	args: {
		buildAgentId: v.id("buildAgents"),
		threadId: v.string(),
		url: v.string(),
		userId: v.id("users"),
	},
	handler: async (
		step,
		{ buildAgentId, threadId, url, userId },
	): Promise<void> => {
		await step.runMutation(internal.buildAgents.mutations.updateBuildAgent, {
			buildAgentId: buildAgentId,
			workflowId: step.workflowId,
		});

		const sitemap = await step.runAction(
			internal.buildAgents.actions.fetchSitemapAction,
			{ url },
		);
		if (!sitemap) {
			await step.runMutation(internal.buildAgents.mutations.updateBuildAgent, {
				buildAgentId: buildAgentId,
				status: "failed",
				error: "Failed to fetch sitemap",
			});
			return;
		}
		const sitemaps = sitemap.map((url) => url.loc);
		await step.runMutation(internal.buildAgents.mutations.updateBuildAgent, {
			status: "fetching_base_content",
			sitemap: sitemaps,
			buildAgentId: buildAgentId,
		});

		const baseSummary = await step.runAction(
			internal.buildAgents.actions.fetchBaseContentAction,
			{ url },
		);
		await step.runMutation(internal.buildAgents.mutations.updateBuildAgent, {
			status: "creating_propositions",
			baseSummary,
			buildAgentId: buildAgentId,
		});

		const propositionsPrompt = await saveMessage(step, components.agent, {
			threadId,
			prompt: `Based on the following documentation overview and available pages, create 3-5 tutorial propositions:

      ## Documentation Summary
      ${baseSummary}
      
      ## Available Documentation URLs
      ${sitemaps.map((url, i) => `${i + 1}. ${url}`).join("\n")}
      
      Create propositions that would help developers learn this technology effectively through hands-on practice.`,
		});
		const propositions = await step.runAction(
			internal.buildAgents.actions.getBuildPropositionsAction,
			{ promptMessageId: propositionsPrompt.messageId, threadId },
		);
		await step.runMutation(internal.buildAgents.mutations.updateBuildAgent, {
			status: "waiting_for_approval",
			propositions: propositions.object.propositions,
			buildAgentId: buildAgentId,
		});

		const proposition = await step.awaitEvent<TutorialProposition>({
			name: "propositionApproved",
		});

		const tutorialPrompt = await saveMessage(step, components.agent, {
			threadId,
			prompt: `Create a tutorial based on this:

      ## Title
      ${proposition.title}
      
      ## Description
      ${proposition.description}
      
      ## Used URLs
      ${proposition.usedUrls.map((url, i) => `${i + 1}. ${url}`).join("\n")}`,
		});
		const tutorialResult = await step.runAction(
			internal.buildAgents.actions.getBuildTutorialAction,
			{ promptMessageId: tutorialPrompt.messageId, threadId },
		);

		const tutorialId = await step.runMutation(
			internal.tutorials.mutations.createTutorialInternal,
			{
				...tutorialResult.object,
				slug: createSlug(tutorialResult.object.title),
				ownerId: userId,
			},
		);
		await step.runMutation(internal.buildAgents.mutations.updateBuildAgent, {
			status: "completed",
			createdTutorial: tutorialId,
			buildAgentId: buildAgentId,
		});
	},
});
