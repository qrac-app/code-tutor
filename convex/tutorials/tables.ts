import { defineTable } from "convex/server";
import { v } from "convex/values";

export default {
  tutorials: defineTable({
    title: v.string(),
    description: v.string(),
  }),
};