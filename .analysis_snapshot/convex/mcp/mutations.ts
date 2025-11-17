import { v } from "convex/values";
import { mutation } from "../_generated/server";
import { createAuth } from "../auth";
import { getMcpAuthSession } from "./utils";

export const startTutorialSession = mutation({
	args: {
		sessionId: v.string(),
		userId: v.optional(v.string()),
		tutorialId: v.id("tutorials"),
	},
	handler: async (ctx, args) => {
		const now = Date.now();

		// Verify the Better Auth session token (defense in depth)
		// sessionId is actually the Better Auth access token
		const auth = createAuth(ctx);
		const session = await auth.api.getMcpSession({
			headers: {
				authorization: `Bearer ${args.sessionId}`,
			},
		});

		if (!session?.userId) {
			throw new Error("Unauthorized: Invalid or expired session");
		}

		// Verify the provided userId matches the session
		if (args.userId && args.userId !== session.userId) {
			throw new Error("Unauthorized: User ID mismatch");
		}

		const authenticatedUserId = session.userId;

		const tutorial = await ctx.db.get(args.tutorialId);
		if (!tutorial) {
			throw new Error("Tutorial not found");
		}

		const totalSteps = tutorial.steps?.length || 0;

		// Check if session already exists
		const existingSession = await ctx.db
			.query("tutorialSessions")
			.withIndex("sessionId", (q) => q.eq("sessionId", args.sessionId))
			.first();

		// If there's a current tutorial in progress, mark it as paused
		if (existingSession && existingSession.tutorialId !== args.tutorialId) {
			const currentProgress = await ctx.db
				.query("tutorialProgress")
				.withIndex("sessionId_tutorialId", (q) =>
					q
						.eq("sessionId", args.sessionId)
						.eq("tutorialId", existingSession.tutorialId),
				)
				.first();

			if (currentProgress && currentProgress.status === "in_progress") {
				await ctx.db.patch(currentProgress._id, {
					status: "paused",
					currentStepIndex: existingSession.currentStepIndex,
					lastAccessedAt: now,
				});
			}
		}

		// Check if user has already started this specific tutorial
		const existingProgress = await ctx.db
			.query("tutorialProgress")
			.withIndex("sessionId_tutorialId", (q) =>
				q.eq("sessionId", args.sessionId).eq("tutorialId", args.tutorialId),
			)
			.first();

		if (existingProgress) {
			// Resume existing tutorial progress
			await ctx.db.patch(existingProgress._id, {
				status: "in_progress",
				lastAccessedAt: now,
			});
		} else {
			// Create new tutorial progress entry
			await ctx.db.insert("tutorialProgress", {
				sessionId: args.sessionId,
				userId: authenticatedUserId,
				tutorialId: args.tutorialId,
				tutorialSlug: tutorial.slug,
				tutorialTitle: tutorial.title,
				status: "in_progress",
				currentStepIndex: 0,
				totalSteps,
				startedAt: now,
				lastAccessedAt: now,
			});
		}

		// Update or create the current session
		if (existingSession) {
			await ctx.db.patch(existingSession._id, {
				userId: authenticatedUserId,
				tutorialId: args.tutorialId,
				currentStepIndex: existingProgress?.currentStepIndex || 0,
				totalSteps,
				lastAccessedAt: now,
			});
			return existingSession._id;
		}

		// Create new session
		return await ctx.db.insert("tutorialSessions", {
			sessionId: args.sessionId,
			userId: authenticatedUserId,
			tutorialId: args.tutorialId,
			currentStepIndex: 0,
			totalSteps,
			lastAccessedAt: now,
		});
	},
});

export const updateStepIndex = mutation({
	args: {
		sessionId: v.string(),
		stepIndex: v.number(),
	},
	handler: async (ctx, args) => {
		const authSession = await getMcpAuthSession(ctx, args.sessionId);

		if (!authSession?.userId) {
			throw new Error("Unauthorized: Invalid or expired session");
		}

		const now = Date.now();
		const session = await ctx.db
			.query("tutorialSessions")
			.withIndex("sessionId", (q) => q.eq("sessionId", args.sessionId))
			.first();

		if (!session) {
			throw new Error("Tutorial session not found");
		}

		if (session.userId !== authSession.userId) {
			throw new Error("Unauthorized: Session does not belong to user");
		}

		await ctx.db.patch(session._id, {
			currentStepIndex: args.stepIndex,
			lastAccessedAt: now,
		});

		const progress = await ctx.db
			.query("tutorialProgress")
			.withIndex("sessionId_tutorialId", (q) =>
				q.eq("sessionId", args.sessionId).eq("tutorialId", session.tutorialId),
			)
			.first();

		if (progress) {
			await ctx.db.patch(progress._id, {
				currentStepIndex: args.stepIndex,
				lastAccessedAt: now,
			});
		}
	},
});

export const completeTutorial = mutation({
	args: {
		sessionId: v.string(),
	},
	handler: async (ctx, args) => {
		const authSession = await getMcpAuthSession(ctx, args.sessionId);

		if (!authSession?.userId) {
			throw new Error("Unauthorized: Invalid or expired session");
		}

		const now = Date.now();
		const session = await ctx.db
			.query("tutorialSessions")
			.withIndex("sessionId", (q) => q.eq("sessionId", args.sessionId))
			.first();

		if (!session) {
			throw new Error("Tutorial session not found");
		}

		if (session.userId !== authSession.userId) {
			throw new Error("Unauthorized: Session does not belong to user");
		}

		const progress = await ctx.db
			.query("tutorialProgress")
			.withIndex("sessionId_tutorialId", (q) =>
				q.eq("sessionId", args.sessionId).eq("tutorialId", session.tutorialId),
			)
			.first();

		if (progress) {
			await ctx.db.patch(progress._id, {
				status: "completed",
				completedAt: now,
				lastAccessedAt: now,
			});
		}
	},
});
