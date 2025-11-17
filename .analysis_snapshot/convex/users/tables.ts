import { defineTable } from "convex/server";
import { v } from "convex/values";

export default {
	userProfiles: defineTable({
		userId: v.string(),
		email: v.string(),
	}),
};
