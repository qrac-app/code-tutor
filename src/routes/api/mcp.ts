import { createFileRoute } from "@tanstack/react-router";
import { createMcpHandler } from "mcp-handler";
import { withMcpAuth } from "better-auth/plugins";
import { z } from "zod";
import { auth } from "convex/betterAuth/auth";

const handler = withMcpAuth(auth, (req, session) => {
	return createMcpHandler(
		(server) => {
			server.registerTool(
				"add",
				{
					title: "Addition Tool",
					description: "Add two numbers",
					inputSchema: {
						a: z.number().describe("First number"),
						b: z.number().describe("Second number"),
					},
					outputSchema: {
						result: z.number().describe("The sum of a and b"),
					},
				},
				async ({ a, b }) => {
					const output = { result: a + b };
					return {
						content: [{ type: "text", text: JSON.stringify(output) }],
						structuredContent: output,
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
});
export const Route = createFileRoute("/api/mcp")({
	server: {
		handlers: {
			POST: async ({ request }) => handler(request),
		},
	},
});
