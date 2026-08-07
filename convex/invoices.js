import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";

export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return [];
    return await ctx.db.query("invoices")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
  },
});

export const create = mutation({
  args: {
    clientId: v.id("clients"),
    clientName: v.string(),
    invoiceNumber: v.string(),
    status: v.union(v.literal("draft"), v.literal("sent"), v.literal("paid"), v.literal("overdue")),
    issueDate: v.number(),
    dueDate: v.number(),
    language: v.optional(v.string()),
    gstRate: v.number(),
    isInterState: v.boolean(),
    subtotal: v.number(),
    cgst: v.number(),
    sgst: v.number(),
    igst: v.number(),
    total: v.number(),
    notes: v.optional(v.string()),
    items: v.array(v.object({
      descriptionOriginal: v.string(),
      descriptionTranslated: v.optional(v.string()),
      quantity: v.number(),
      unit: v.string(),
      rate: v.number(),
      amount: v.number(),
    })),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("Not authenticated");
    return await ctx.db.insert("invoices", { ...args, userId });
  },
});

export const markPaid = mutation({
  args: { id: v.id("invoices") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("Not authenticated");
    
    const invoice = await ctx.db.get(args.id);
    if (!invoice || invoice.userId !== userId) throw new Error("Not authorized");
    
    await ctx.db.patch(args.id, { status: "paid" });
  },
});

export const remove = mutation({
  args: { id: v.id("invoices") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("Not authenticated");
    
    const invoice = await ctx.db.get(args.id);
    if (!invoice || invoice.userId !== userId) throw new Error("Not authorized");
    
    await ctx.db.delete(args.id);
  }
});
