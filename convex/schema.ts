import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

export default defineSchema({
  ...authTables,
  tutorials: defineTable({
    title: v.string(),
    description: v.string(),
  }),
  buildAgents: defineTable({
    url: v.string(),
    status: v.union(v.literal("fetching_sitemap"), v.literal("fetching_base_content"), v.literal("creating_propositions"), v.literal("waiting_for_approval"), v.literal("generating_tutorial"), v.literal("completed"), v.literal("failed")),
    sitemap: v.optional(v.array(v.string())),
    baseSummary: v.optional(v.string()),
    propositions: v.optional(v.array(v.object({
      title: v.string(),
      description: v.string(),
      usedUrls: v.array(v.string()),
    }))),
    createdTutorial: v.optional(v.id("tutorials")),
    error: v.optional(v.string()),
  })
});