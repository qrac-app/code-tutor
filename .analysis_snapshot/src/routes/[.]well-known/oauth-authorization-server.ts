import { createFileRoute } from "@tanstack/react-router";
import { api } from "convex/_generated/api";
import { fetchMutation } from "@/lib/authServer";

export const Route = createFileRoute("/.well-known/oauth-authorization-server")(
	{
		server: {
			handlers: {
				GET: async ({ request: _request }) => {
					const res = await fetchMutation(api.auth.getMcpOAuthConfig, {});
					return new Response(JSON.stringify(res), {
						status: 200,
						headers: {
							"Content-Type": "application/json",
							"Access-Control-Allow-Origin": "*",
							"Access-Control-Allow-Methods": "POST, OPTIONS",
							"Access-Control-Allow-Headers": "Content-Type, Authorization",
							"Access-Control-Max-Age": "86400",
						},
					});
				},
			},
		},
	},
);
