// See the docs at https://docs.convex.dev/agents/usage-tracking
import { vProviderMetadata, vUsage } from "@convex-dev/agent";
import { defineTable } from "convex/server";
import { v } from "convex/values";

export default {
  users: defineTable({
    email: v.string(),
  }),
};