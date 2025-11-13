import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { createFileRoute } from "@tanstack/react-router";
import { api } from "convex/_generated/api";
import { ConvexHttpClient } from "convex/browser";
import { z } from "zod";
import { createMcpHandler } from "mcp-handler";
import { handleMcpRequest } from "@/lib/mcp";


const handler = createMcpHandler(
  (server) => {
    server.registerTool(
			"start_tutorial",
			{
				title: "Tool to add a todo to a list of todos",
				description: "Add a todo to a list of todos",
			},
			async () => {
				console.log("DUPA");
				const CONVEX_URL = import.meta.env.VITE_CONVEX_URL;
				if (!CONVEX_URL) {
					throw new Error("missing envar VITE_CONVEX_URL");
				}
				const httpClient = new ConvexHttpClient(CONVEX_URL);
				console.log("DUPA1");
				const result = await httpClient.query(api.mcp.queries.getTutorials);
				console.log("DUPA2", result);
				return {
					content: [{ type: "text", text: result.join("\n") }],
				};
			},
		);
  },
  {
    // Optional server options
  },
  {
    // Optional redis config
    // redisUrl: process.env.REDIS_URL,
    // basePath: "/api", // this needs to match where the [transport] is located.
    // maxDuration: 60,
    // verboseLogs: true,
  }
);
// const server = new McpServer({
// 	name: "start-server",
// 	version: "1.0.0",
// });

// server.registerTool(
// 	"start_tutorial",
// 	{
// 		title: "Tool to add a todo to a list of todos",
// 		description: "Add a todo to a list of todos",
// 	},
// 	async () => {
// 		console.log("DUPA");
// 		const CONVEX_URL = import.meta.env.VITE_CONVEX_URL;
// 		if (!CONVEX_URL) {
// 			throw new Error("missing envar VITE_CONVEX_URL");
// 		}
// 		const httpClient = new ConvexHttpClient(CONVEX_URL);
// 		console.log("DUPA1");
// 		const result = await httpClient.query(api.mcp.queries.getTutorials);
// 		console.log("DUPA2", result);
// 		return {
// 			content: [{ type: "text", text: result.join("\n") }],
// 		};
// 	},
// );

// server.registerResource(
//   "counter-value",
//   "count://",
//   {
//     title: "Counter Resource",
//     description: "Returns the current value of the counter",
//   },
//   async (uri) => {
//     return {
//       contents: [
//         {
//           uri: uri.href,
//           text: `The counter is at 20!`,
//         },
//       ],
//     };
//   }
// );

export const Route = createFileRoute("/api/mcp")({
	server: {
		handlers: {
			POST: async ({ request }) => await handler(request),
		},
	},
});
