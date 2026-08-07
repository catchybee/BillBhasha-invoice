import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  ...authTables,
  users: defineTable({
    name: v.optional(v.string()),
    image: v.optional(v.string()),
    email: v.optional(v.string()),
    emailVerificationTime: v.optional(v.number()),
    phone: v.optional(v.string()),
    phoneVerificationTime: v.optional(v.number()),
    isAnonymous: v.optional(v.boolean()),
    
    // Custom BillBhasha fields
    businessName: v.optional(v.string()),
    ownerName: v.optional(v.string()),
    gstin: v.optional(v.string()),
    stateCode: v.optional(v.string()),
    defaultLanguage: v.optional(v.string()), // default: "en"
    isInterStateDefault: v.optional(v.boolean()), // default: false
  }).index("email", ["email"]),

  clients: defineTable({
    userId: v.id("users"),
    name: v.string(),
    phone: v.optional(v.string()),
    email: v.optional(v.string()),
    language: v.optional(v.string()), // default: "en"
    stateCode: v.optional(v.string()),
    gstin: v.optional(v.string()),
    address: v.optional(v.string()),
  }).index("by_user", ["userId"]),

  invoices: defineTable({
    userId: v.id("users"),
    clientId: v.id("clients"),
    clientName: v.string(),
    invoiceNumber: v.string(), // BB-0001
    status: v.union(v.literal("draft"), v.literal("sent"), v.literal("paid"), v.literal("overdue")),
    issueDate: v.number(), // Unix timestamp
    dueDate: v.number(),
    language: v.optional(v.string()), // default: "en"
    gstRate: v.number(), // 0, 5, 12, 18, 28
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
  }).index("by_user", ["userId"]),

  receipts: defineTable({
    userId: v.id("users"),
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
  }).index("by_user", ["userId"]),
});
