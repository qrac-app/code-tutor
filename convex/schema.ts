import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  tutorials: defineTable({
    title: v.string(),
    description: v.string(),
  }),
});