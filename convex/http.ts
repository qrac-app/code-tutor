import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { authComponent, createAuth } from "./auth";

const http = httpRouter();

authComponent.registerRoutes(http, createAuth);

// MCP auth verification endpoint
// This is called by the TanStack Start MCP handler to verify OAuth tokens
http.route({
	path: "/mcp/auth",
	method: "POST",
	handler: httpAction(async (ctx, request) => {
		try {
			// Create auth instance with proper Convex context
			const auth = createAuth(ctx);

			// Check authentication
			const authHeader = request.headers.get("authorization");
			if (!authHeader || !authHeader.startsWith("Bearer ")) {
				return new Response(JSON.stringify({ authenticated: false }), {
					status: 401,
					headers: { "content-type": "application/json" },
				});
			}

			// Verify the session using Better Auth
			const session = await auth.api.getMcpSession({
				headers: request.headers,
			});

			if (!session) {
				return new Response(JSON.stringify({ authenticated: false }), {
					status: 401,
					headers: { "content-type": "application/json" },
				});
			}

			// Session is valid
			return new Response(
				JSON.stringify({
					authenticated: true,
					userId: session.userId,
				}),
				{
					status: 200,
					headers: { "content-type": "application/json" },
				},
			);
		} catch (error) {
			console.error("Error verifying MCP auth:", error);
			return new Response(
				JSON.stringify({
					authenticated: false,
					error: error instanceof Error ? error.message : String(error),
				}),
				{
					status: 500,
					headers: { "content-type": "application/json" },
				},
			);
		}
	}),
});

export default http;
