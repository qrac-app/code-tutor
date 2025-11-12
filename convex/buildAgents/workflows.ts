import { createThread, saveMessage } from "@convex-dev/agent";
import { v } from "convex/values";
import { tutorialSchema } from "../../src/features/buildAgents/types";
import type { TutorialProposition } from "../../src/lib/createPropositionsFromBaseContent";
import { createSlug } from "../../src/lib/utils";
import { components, internal } from "../_generated/api";
import { workflow } from "../workflow";
import { createTutorialPrompt, tutorialGenerationAgent } from "./agents";

export const buildAgentWorkflow = workflow.define({
	args: {
		buildAgentId: v.id("buildAgents"),
		url: v.string(),
		userId: v.string(),
	},
	handler: async (step, { buildAgentId, url, userId }): Promise<void> => {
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

		const propositionsThreadId = await createThread(step, components.agent, {
			userId: userId,
			title: `Build Proposition Agent for ${buildAgentId}`,
		});
		const propositionsPrompt = await saveMessage(step, components.agent, {
			threadId: propositionsThreadId,
			prompt: `Based on the following documentation overview and available pages, create 3-5 tutorial propositions:

      ## Documentation Summary
      ${baseSummary}
      
      ## Available Documentation URLs
      ${sitemaps.map((url, i) => `${i + 1}. ${url}`).join("\n")}
      
      Create propositions that would help developers learn this technology effectively through hands-on practice.`,
		});
		const propositions = await step.runAction(
			internal.buildAgents.actions.getBuildPropositionsAction,
			{
				promptMessageId: propositionsPrompt.messageId,
				threadId: propositionsThreadId,
			},
		);
		await step.runMutation(internal.buildAgents.mutations.updateBuildAgent, {
			status: "waiting_for_approval",
			propositions: propositions.object.propositions,
			buildAgentId: buildAgentId,
		});

		const proposition = await step.awaitEvent<TutorialProposition>({
			name: "propositionApproved",
		});

		const tutorialThreadId = await createThread(step, components.agent, {
			userId: userId,
			title: `Build Tutorial Agent for ${buildAgentId}`,
		});
		const tutorialPrompt = await saveMessage(step, components.agent, {
			threadId: tutorialThreadId,
			prompt: createTutorialPrompt(
				proposition.title,
				proposition.description,
				proposition.usedUrls,
			),
		});
		const tutorialResult = await step.runAction(
			internal.buildAgents.actions.getBuildTutorialAction,
			{ promptMessageId: tutorialPrompt.messageId, threadId: tutorialThreadId },
		);
		const tutorial = JSON.parse(tutorialResult.text);
		const validated = tutorialSchema.parse(tutorial);

		const tutorialId = await step.runMutation(
			internal.tutorials.mutations.createTutorialInternal,
			{
				...validated,
				title: proposition.title,
				description: proposition.description,
				slug: createSlug(proposition.title),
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

export const recreateBuildAgentWorkflow = workflow.define({
	args: {
		tutorialId: v.id("tutorials"),
		buildAgentId: v.id("buildAgents"),
		proposition: v.object({
			title: v.string(),
			description: v.string(),
			usedUrls: v.array(v.string()),
		}),
		userId: v.string(),
	},
	handler: async (
		step,
		{ tutorialId, buildAgentId, proposition, userId },
	): Promise<void> => {
		const tutorialThreadId = await createThread(step, components.agent, {
			userId: userId,
			title: `Build Tutorial Agent for ${buildAgentId}`,
		});
		const tutorialResult = await step.runAction(
			internal.buildAgents.actions.getBuildTutorialAction,
			{
				prompt: createTutorialPrompt(
					proposition.title,
					proposition.description,
					proposition.usedUrls,
				),
				threadId: tutorialThreadId,
			},
		);
		const tutorial = JSON.parse(tutorialResult.text);
		const validated = tutorialSchema.parse(tutorial);

		await step.runMutation(
			internal.tutorials.mutations.updateTutorialInternal,
			{
				...validated,
				tutorialId,
			},
		);
		await step.runMutation(internal.buildAgents.mutations.updateBuildAgent, {
			status: "completed",
			createdTutorial: tutorialId,
			buildAgentId: buildAgentId,
		});
	},
});
