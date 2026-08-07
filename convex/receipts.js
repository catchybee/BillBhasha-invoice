import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";

export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return [];
    return await ctx.db.query("receipts")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
  },
});

export const save = mutation({
  args: {
    vendorName: v.optional(v.string()),
    receiptDate: v.optional(v.number()),
    gstin: v.optional(v.string()),
    totalAmount: v.optional(v.number()),
    taxAmount: v.optional(v.number()),
    lineItems: v.array(v.object({
      description: v.string(),
      quantity: v.number(),
      price: v.number(),
    })),
    confidenceScore: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("Not authenticated");
    return await ctx.db.insert("receipts", { ...args, userId });
  },
});
