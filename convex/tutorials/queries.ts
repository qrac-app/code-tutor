import { Doc } from "../_generated/dataModel";
import { query } from "../_generated/server";

export const list = query({
  handler: async (ctx): Promise<Doc<"tutorials">[]> => {
    return await ctx.db.query("tutorials").collect();
  },
});
