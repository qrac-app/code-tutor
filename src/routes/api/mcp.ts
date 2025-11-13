import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { handleMcpRequest } from "../../lib/mcpHandler";

// Create MCP server instance
const createMcpServer = () => {
	const server = new McpServer(
		{
			name: "code-tutor",
			version: "1.0.0",
		},
		{
			capabilities: {
				tools: {},
			},
		},
	);

	// Register tools
	server.registerTool(
		"add",
		{
			description: "Add two numbers",
			inputSchema: {
				a: z.number().describe("First number"),
				b: z.number().describe("Second number"),
			},
		},
		async ({ a, b }: { a: number; b: number }) => {
			const result = a + b;
			return {
				content: [
					{
						type: "text",
						text: JSON.stringify({ result }),
					},
				],
			};
		},
	);

	return server;
};

// Verify auth by calling Convex backend
const verifyMcpAuth = async (request: Request): Promise<boolean> => {
	const convexSiteUrl = process.env.VITE_CONVEX_SITE_URL;
	if (!convexSiteUrl) {
		console.error("VITE_CONVEX_SITE_URL not set");
		return false;
	}

	try {
		const authCheckUrl = `${convexSiteUrl}/mcp/auth`;
		const response = await fetch(authCheckUrl, {
			method: "POST",
			headers: {
				authorization: request.headers.get("authorization") || "",
			},
		});

		return response.ok;
	} catch (error) {
		console.error("Auth verification error:", error);
		return false;
	}
};

const handler = async (request: Request) => {
	// Check if authorization header is present
	const authHeader = request.headers.get("authorization");
	if (!authHeader || !authHeader.startsWith("Bearer ")) {
		const baseURL = process.env.SITE_URL || "http://localhost:3000";
		const wwwAuthenticateValue = `Bearer resource_metadata="${baseURL}/.well-known/oauth-protected-resource"`;
		return Response.json(
			{
				jsonrpc: "2.0",
				error: {
					code: -32000,
					message: "Unauthorized: Authentication required",
					data: {
						"www-authenticate": wwwAuthenticateValue,
					},
				},
				id: null,
			},
			{
				status: 401,
				headers: {
					"www-authenticate": wwwAuthenticateValue,
				},
			},
		);
	}

	// Verify authentication with Convex backend
	const isAuthenticated = await verifyMcpAuth(request);
	if (!isAuthenticated) {
		const baseURL = process.env.SITE_URL || "http://localhost:3000";
		const wwwAuthenticateValue = `Bearer resource_metadata="${baseURL}/.well-known/oauth-protected-resource"`;
		return Response.json(
			{
				jsonrpc: "2.0",
				error: {
					code: -32000,
					message: "Unauthorized: Invalid session",
					data: {
						"www-authenticate": wwwAuthenticateValue,
					},
				},
				id: null,
			},
			{
				status: 401,
				headers: {
					"www-authenticate": wwwAuthenticateValue,
				},
			},
		);
	}

	// Handle MCP request
	const server = createMcpServer();
	return handleMcpRequest(request, server);
};

export const Route = createFileRoute("/api/mcp")({
	server: {
		handlers: {
			POST: async ({ request }) => handler(request),
		},
	},
});
