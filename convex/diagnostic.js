import { query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const dumpData = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    const users = await ctx.db.query("users").collect();
    const authAccounts = await ctx.db.system.query("_authAccount").collect().catch(() => []);
    
    return {
      currentUserId: userId,
      users,
      authAccounts,
    };
  },
});
