import { fetchMutation } from "@/lib/authServer";
import { createFileRoute } from "@tanstack/react-router";
import { type OAuthAccessToken, withMcpAuth } from "better-auth/plugins";
import { api } from "convex/_generated/api";
import { ConvexHttpClient } from "convex/browser";
import { createMcpHandler } from "mcp-handler";
import { z } from "zod";

const getHttpClient = () => {
	const CONVEX_URL = import.meta.env.VITE_CONVEX_URL;
	if (!CONVEX_URL) {
		throw new Error("missing envar VITE_CONVEX_URL");
	}
	return new ConvexHttpClient(CONVEX_URL);
};

const handler = withMcpAuth(
	{
		api: {
			getMcpSession: async (args: {
				headers: Headers;
			}): Promise<OAuthAccessToken | null> => {
				const headersObj: Record<string, string> = {};
				args.headers.forEach((value: string, key: string) => {
					headersObj[key] = value;
				});
				return await getHttpClient().mutation(api.auth.getMcpSession, {
					headers: headersObj,
				});
			},
		},
		options: {
			baseURL: import.meta.env.VITE_SITE_URL,
		},
	},
	(req, session) => {
		if (!session) {
			throw new Error("Session not found");
		}
		const sessionId = session.accessToken;
		const userId = session.userId;
		if (!userId) {
			throw new Error("User ID not found in session");
		}

		// Create HTTP client for all Convex calls
		// Note: Authentication is verified in each Convex function using the Better Auth token (sessionId)
		const httpClient = getHttpClient();

		return createMcpHandler(
			(server) => {
				// Start Tutorial - Loads tutorial and shows first step
				server.registerTool(
					"start_tutorial",
					{
						title: "Start Tutorial",
						description:
							"Start a new tutorial with specified slug and show the first step",
						inputSchema: {
							slug: z.string().describe("The slug of the tutorial to start"),
						},
						outputSchema: {
							tutorial: z.object({
								title: z.string(),
								description: z.string(),
								difficulty: z.enum(["beginner", "intermediate", "advanced"]),
								slug: z.string(),
								totalSteps: z.number(),
							}),
							currentStep: z.object({
								stepNumber: z.number(),
								title: z.string(),
								markdown: z.string(),
							}),
						},
					},
					async ({ slug }) => {
						const tutorial = await httpClient.query(
							api.mcp.queries.getMcpTutorial,
							{
								slug,
							},
						);

						if (!tutorial) {
							throw new Error(`Tutorial with slug "${slug}" not found`);
						}

						if (!tutorial.steps || tutorial.steps.length === 0) {
							throw new Error(`Tutorial "${slug}" has no steps`);
						}

						// Store tutorial state in Convex
						await httpClient.mutation(api.mcp.mutations.startTutorialSession, {
							sessionId,
							userId,
							tutorialId: tutorial._id,
						});

						const firstStep = tutorial.steps[0];

						const fullContent = `PRESENT THE FOLLOWING TUTORIAL STEP TO THE USER EXACTLY AS WRITTEN. DO NOT SUMMARIZE, TRUNCATE, OR MODIFY THE CONTENT. SHOW ALL CODE EXAMPLES AND EXPLANATIONS IN FULL:

---

# Tutorial: ${tutorial.title}

**Description:** ${tutorial.description}

**Difficulty:** ${tutorial.difficulty}
**Total Steps:** ${tutorial.steps.length}

---

## Step 1: ${firstStep.title}

${firstStep.markdown}

---

When you're ready, say "next step" to continue.`;

						return {
							content: [
								{
									type: "text",
									text: fullContent,
								},
							],
							structuredContent: {
								tutorial: {
									title: tutorial.title,
									description: tutorial.description,
									difficulty: tutorial.difficulty,
									slug: tutorial.slug,
									totalSteps: tutorial.steps.length,
								},
								currentStep: {
									stepNumber: 1,
									title: firstStep.title,
									markdown: firstStep.markdown,
								},
							},
						};
					},
				);

				// Next Step - Advance to the next step
				server.registerTool(
					"next_step",
					{
						title: "Next Step",
						description: "Move to the next step in the current tutorial",
						inputSchema: {},
						outputSchema: {
							currentStep: z.object({
								stepNumber: z.number(),
								title: z.string(),
								markdown: z.string(),
							}),
							completed: z.boolean(),
						},
					},
					async () => {
						const tutorialSession = await httpClient.query(
							api.mcp.queries.getTutorialSession,
							{
								sessionId,
							},
						);

						if (!tutorialSession) {
							throw new Error(
								"No tutorial in progress. Please start a tutorial first using 'start_tutorial'.",
							);
						}

						const tutorial = await httpClient.query(
							api.mcp.queries.getTutorialById,
							{
								tutorialId: tutorialSession.tutorialId,
							},
						);

						if (!tutorial || !tutorial.steps) {
							throw new Error("Tutorial not found");
						}

						const nextStepIndex = tutorialSession.currentStepIndex + 1;

						if (nextStepIndex >= tutorial.steps.length) {
							// Mark tutorial as completed
							await httpClient.mutation(api.mcp.mutations.completeTutorial, {
								sessionId,
							});

							return {
								content: [
									{
										type: "text",
										text: `🎉 **Congratulations!** You've completed the tutorial "${tutorial.title}"!\n\nYou've finished all ${tutorial.steps.length} steps. Great job!`,
									},
								],
								structuredContent: {
									currentStep: {
										stepNumber: tutorial.steps.length,
										title: "Tutorial Completed",
										markdown: `You've completed all steps in "${tutorial.title}"`,
									},
									completed: true,
								},
							};
						}

						// Update step index in Convex
						await httpClient.mutation(api.mcp.mutations.updateStepIndex, {
							sessionId,
							stepIndex: nextStepIndex,
						});

						const nextStep = tutorial.steps[nextStepIndex];

						const stepContent = `PRESENT THE FOLLOWING TUTORIAL STEP TO THE USER EXACTLY AS WRITTEN. DO NOT SUMMARIZE, TRUNCATE, OR MODIFY THE CONTENT. SHOW ALL CODE EXAMPLES AND EXPLANATIONS IN FULL:

---

## Step ${nextStepIndex + 1} of ${tutorial.steps.length}: ${nextStep.title}

${nextStep.markdown}

---

When you're ready, say "next step" to continue.`;

						return {
							content: [
								{
									type: "text",
									text: stepContent,
								},
							],
							structuredContent: {
								currentStep: {
									stepNumber: nextStepIndex + 1,
									title: nextStep.title,
									markdown: nextStep.markdown,
								},
								completed: false,
							},
						};
					},
				);

				// Get Current Step - View current step again
				server.registerTool(
					"get_current_step",
					{
						title: "Get Current Step",
						description: "View the current step in the tutorial",
						inputSchema: {},
						outputSchema: {
							tutorial: z.object({
								title: z.string(),
								slug: z.string(),
								totalSteps: z.number(),
							}),
							currentStep: z.object({
								stepNumber: z.number(),
								title: z.string(),
								markdown: z.string(),
							}),
						},
					},
					async () => {
						const tutorialSession = await httpClient.query(
							api.mcp.queries.getTutorialSession,
							{
								sessionId,
							},
						);

						if (!tutorialSession) {
							throw new Error(
								"No tutorial in progress. Please start a tutorial first using 'start_tutorial'.",
							);
						}

						const tutorial = await httpClient.query(
							api.mcp.queries.getTutorialById,
							{
								tutorialId: tutorialSession.tutorialId,
							},
						);

						if (!tutorial || !tutorial.steps) {
							throw new Error("Tutorial not found");
						}

						const stepIndex = tutorialSession.currentStepIndex;
						const currentStep = tutorial.steps[stepIndex];

						const fullContent = `PRESENT THE FOLLOWING TUTORIAL STEP TO THE USER EXACTLY AS WRITTEN. DO NOT SUMMARIZE, TRUNCATE, OR MODIFY THE CONTENT. SHOW ALL CODE EXAMPLES AND EXPLANATIONS IN FULL:

---

# Tutorial: ${tutorial.title}

## Step ${stepIndex + 1} of ${tutorial.steps.length}: ${currentStep.title}

${currentStep.markdown}

---

When you're ready, say "next step" to continue.`;

						return {
							content: [
								{
									type: "text",
									text: fullContent,
								},
							],
							structuredContent: {
								tutorial: {
									title: tutorial.title,
									slug: tutorial.slug,
									totalSteps: tutorial.steps.length,
								},
								currentStep: {
									stepNumber: stepIndex + 1,
									title: currentStep.title,
									markdown: currentStep.markdown,
								},
							},
						};
					},
				);

				// List Available Tutorials
				server.registerTool(
					"list_tutorials",
					{
						title: "List Tutorials",
						description: "List all available tutorials",
						inputSchema: {},
						outputSchema: {
							tutorials: z.array(
								z.object({
									slug: z.string(),
									title: z.string(),
									description: z.string(),
									difficulty: z.enum(["beginner", "intermediate", "advanced"]),
									totalSteps: z.number(),
								}),
							),
						},
					},
					async () => {
						const tutorials = await httpClient.query(
							api.tutorials.queries.getTutorials,
						);

						const tutorialList = tutorials.map((t) => ({
							slug: t.slug,
							title: t.title,
							description: t.description,
							difficulty: t.difficulty || "beginner",
							totalSteps: t.steps?.length || 0,
						}));

						const tutorialText = tutorialList
							.map(
								(t) =>
									`- **${t.title}** (${t.slug})\n  - Difficulty: ${t.difficulty}\n  - Steps: ${t.totalSteps}\n  - ${t.description}`,
							)
							.join("\n\n");

						return {
							content: [
								{
									type: "text",
									text: `# Available Tutorials\n\n${tutorialText}\n\n---\n\nTo start a tutorial, use the 'start_tutorial' tool with the slug of your choice.`,
								},
							],
							structuredContent: {
								tutorials: tutorialList,
							},
						};
					},
				);

				// Reset Tutorial - Start over from the beginning
				server.registerTool(
					"reset_tutorial",
					{
						title: "Reset Tutorial",
						description: "Reset the current tutorial to the first step",
						inputSchema: {},
						outputSchema: {
							message: z.string(),
						},
					},
					async () => {
						const tutorialSession = await httpClient.query(
							api.mcp.queries.getTutorialSession,
							{
								sessionId,
							},
						);

						if (!tutorialSession) {
							throw new Error(
								"No tutorial in progress. Please start a tutorial first using 'start_tutorial'.",
							);
						}

						await httpClient.mutation(api.mcp.mutations.updateStepIndex, {
							sessionId,
							stepIndex: 0,
						});

						const tutorial = await httpClient.query(
							api.mcp.queries.getTutorialById,
							{
								tutorialId: tutorialSession.tutorialId,
							},
						);

						if (!tutorial || !tutorial.steps) {
							throw new Error("Tutorial not found");
						}

						const firstStep = tutorial.steps[0];

						const resetContent = `PRESENT THE FOLLOWING TUTORIAL STEP TO THE USER EXACTLY AS WRITTEN. DO NOT SUMMARIZE, TRUNCATE, OR MODIFY THE CONTENT. SHOW ALL CODE EXAMPLES AND EXPLANATIONS IN FULL:

---

Tutorial "${tutorial.title}" has been reset to the beginning.

## Step 1: ${firstStep.title}

${firstStep.markdown}

---

When you're ready, say "next step" to continue.`;

						return {
							content: [
								{
									type: "text",
									text: resetContent,
								},
							],
							structuredContent: {
								message: "Tutorial reset to step 1",
							},
						};
					},
				);

				// Get Tutorial History - View all tutorials done in this session
				server.registerTool(
					"get_tutorial_history",
					{
						title: "Get Tutorial History",
						description:
							"View all tutorials started in this session with their status",
						inputSchema: {},
						outputSchema: {
							history: z.array(
								z.object({
									tutorialTitle: z.string(),
									tutorialSlug: z.string(),
									status: z.enum(["in_progress", "completed", "paused"]),
									currentStep: z.number(),
									totalSteps: z.number(),
									startedAt: z.number(),
									completedAt: z.optional(z.number()),
								}),
							),
						},
					},
					async () => {
						const history = await httpClient.query(
							api.mcp.queries.getSessionTutorialHistory,
							{
								sessionId,
							},
						);

						if (!history || history.length === 0) {
							return {
								content: [
									{
										type: "text",
										text: "You haven't started any tutorials in this session yet.\n\nUse 'list_tutorials' to see available tutorials, or 'start_tutorial' to begin one.",
									},
								],
								structuredContent: {
									history: [],
								},
							};
						}

						const historyList = history.map((h) => ({
							tutorialTitle: h.tutorialTitle,
							tutorialSlug: h.tutorialSlug,
							status: h.status,
							currentStep: h.currentStepIndex + 1,
							totalSteps: h.totalSteps,
							startedAt: h.startedAt,
							completedAt: h.completedAt,
						}));

						const historyText = historyList
							.map((h) => {
								const statusEmoji =
									h.status === "completed"
										? "✅"
										: h.status === "in_progress"
											? "▶️"
											: "⏸️";
								const progress = `${h.currentStep}/${h.totalSteps}`;
								const date = new Date(h.startedAt).toLocaleDateString();
								return `${statusEmoji} **${h.tutorialTitle}** (${h.tutorialSlug})\n  - Status: ${h.status}\n  - Progress: ${progress} steps\n  - Started: ${date}${h.completedAt ? `\n  - Completed: ${new Date(h.completedAt).toLocaleDateString()}` : ""}`;
							})
							.join("\n\n");

						return {
							content: [
								{
									type: "text",
									text: `# Your Tutorial History\n\n${historyText}\n\n---\n\nTo resume a paused tutorial, use 'start_tutorial' with its slug.`,
								},
							],
							structuredContent: {
								history: historyList,
							},
						};
					},
				);
			},
			{
				// Optional server options
			},
			{
				// Optional redis config
				redisUrl: process.env.REDIS_URL,
				basePath: "/api", // this needs to match where the [transport] is located.
				maxDuration: 60,
				verboseLogs: true,
			},
		)(req);
	},
);
export const Route = createFileRoute("/api/mcp")({
	server: {
		handlers: {
			GET: async ({ request }) => handler(request),
			POST: async ({ request }) => handler(request),
		},
	},
});
