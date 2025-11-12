import { defineSchema } from "convex/server";
import usageTables from "./usageTracking/tables";
import tutorialTables from "./tutorials/tables";
import buildAgentsTables from "./buildAgents/tables";
import usersTables from "./users/tables";

export default defineSchema({
  ...usersTables,
  ...tutorialTables,
  ...buildAgentsTables,
  ...usageTables,
});