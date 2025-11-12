import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { withMcpAuth } from "better-auth/plugins";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { handleMcpRequest } from "@/lib/mcp";
import { auth } from "convex/betterAuth/auth";

const server = new McpServer({
	name: "demo-server",
	version: "1.0.0",
});

// Add an addition tool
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

export const Route = createFileRoute("/api/mcp")({
	server: {
		handlers: {
			POST: async ({ request }) => withMcpAuth(auth, (req, session) => handleMcpRequest(req, server)),
		},
	},
});
