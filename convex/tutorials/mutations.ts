import { internalMutation } from "../_generated/server";
import schema from "../schema";

export const createTutorialInternal = internalMutation({
  args: {...schema.tables.tutorials.validator.fields},
  handler: async (ctx, args) => {
    return await ctx.db.insert("tutorials", { ...args });
  },
});