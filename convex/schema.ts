import { defineSchema } from "convex/server";
import { authTables } from "@convex-dev/auth/server";
import usageTables from "./usageTracking/tables";
import tutorialTables from "./tutorials/tables";
import buildAgentsTables from "./buildAgents/tables";

export default defineSchema({
  ...authTables,
  ...tutorialTables,
  ...buildAgentsTables,
  ...usageTables,
});