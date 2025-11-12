import { vWorkflowId } from "@convex-dev/workflow";
import { vResultValidator } from "@convex-dev/workpool";
import { v } from "convex/values";
import { partial } from "convex-helpers/validators";
import { internal } from "../_generated/api";
import type { Id } from "../_generated/dataModel";
import { internalMutation, mutation } from "../_generated/server";
import { authComponent } from "../auth";
import schema from "../schema";
import { workflow } from "../workflow";

export const createBuildAgent = mutation({
	args: { url: v.string() },
	handler: async (ctx, args) => {
		const identity = await ctx.auth.getUserIdentity();
		const userId = identity?.subject;
		if (!userId) {
			throw new Error("User not authenticated");
		}
		const newBuildAgentId = await ctx.db.insert("buildAgents", {
			url: args.url,
			status: "fetching_sitemap",
			ownerId: userId,
		});

		await ctx.scheduler.runAfter(
			0,
			internal.buildAgents.actions.startBuildAgentAction,
			{
				buildAgentId: newBuildAgentId,
				userId: userId,
				url: args.url,
			},
		);
		return newBuildAgentId;
	},
});

export const recreateBuildAgent = mutation({
	args: { buildAgentId: v.id("buildAgents") },
	handler: async (ctx, args) => {
		const identity = await ctx.auth.getUserIdentity();
		const userId = identity?.subject
		if (!userId) {
			throw new Error("User not authenticated");
		}
		const buildAgent = await ctx.db.get(args.buildAgentId);
		if (!buildAgent) {
			throw new Error("Build agent not found");
		}
		if (buildAgent.ownerId !== userId) {
			throw new Error("User does not own build agent");
		}
		if (!buildAgent.proposition) {
			throw new Error("Build agent has no proposition");
		}
		if (!buildAgent.createdTutorial) {
			throw new Error("Build agent has no tutorial");
		}

		await ctx.db.patch(args.buildAgentId, {
			status: "generating_tutorial",
		});

		await ctx.scheduler.runAfter(
			0,
			internal.buildAgents.actions.startRecreateBuildAgentAction,
			{
				buildAgentId: args.buildAgentId,
				userId: userId,
				proposition: buildAgent.proposition,
				tutorialId: buildAgent.createdTutorial,
			},
		);
	},
});

export const deleteBuildAgent = mutation({
	args: { buildAgentId: v.id("buildAgents") },
	handler: async (ctx, args) => {
		await ctx.db.delete(args.buildAgentId);
	},
});

export const updateBuildAgent = internalMutation({
	args: {
		...partial(schema.tables.buildAgents.validator.fields),
		buildAgentId: v.id("buildAgents"),
	},
	handler: async (ctx, { buildAgentId, ...args }) => {
		await ctx.db.patch(buildAgentId, args);
	},
});

export const updateBuildAgentProposition = mutation({
	args: {
		buildAgentId: v.id("buildAgents"),
		proposition: v.object({
			title: v.string(),
			description: v.string(),
			usedUrls: v.array(v.string()),
		}),
	},
	handler: async (ctx, args) => {
		const buildAgent = await ctx.runQuery(
			internal.buildAgents.queries.getBuildAgentInternal,
			{ buildAgentId: args.buildAgentId },
		);
		if (
			!buildAgent ||
			!buildAgent.workflowId ||
			buildAgent.status !== "waiting_for_approval"
		) {
			throw new Error("Build agent not found");
		}
		await ctx.db.patch(args.buildAgentId, {
			status: "generating_tutorial",
			proposition: args.proposition,
		});
		await workflow.sendEvent(ctx, {
			workflowId: buildAgent.workflowId,
			name: "propositionApproved",
			value: args.proposition,
		});
	},
});

export const handleBuildAgentOnCompleteInternal = internalMutation({
	args: {
		workflowId: vWorkflowId,
		result: vResultValidator,
		context: v.any(), // used to pass through data from the start site.
	},
	handler: async (ctx, args) => {
		const buildAgentId = (args.context as { buildAgentId: Id<"buildAgents"> })
			.buildAgentId;
		if (args.result.kind === "failed") {
			await ctx.db.patch(buildAgentId, {
				status: "failed",
				error: args.result.error,
			});
		} else if (args.result.kind === "canceled") {
			await ctx.db.patch(buildAgentId, {
				status: "failed",
				error: "Workflow canceled",
			});
		}
	},
});
