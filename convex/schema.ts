import { defineSchema } from "convex/server";
import buildAgentsTables from "./buildAgents/tables";
import mcpTables from "./mcp/tables";
import tutorialTables from "./tutorials/tables";
import usageTables from "./usageTracking/tables";
import usersTables from "./users/tables";

export default defineSchema({
	...usersTables,
	...tutorialTables,
	...buildAgentsTables,
	...usageTables,
	...mcpTables,
});
