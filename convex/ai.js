"use node";

import { action } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { v, ConvexError } from "convex/values";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Resilient model generator with automated fallback
async function generateWithFallback(genAI, contents) {
  const models = ["gemini-2.5-flash", "gemini-flash-lite-latest", "gemini-flash-latest"];
  let lastError = null;
  for (const modelName of models) {
    try {
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent(contents);
      const response = await result.response;
      let text = response.text();
      text = text.replace(/```json/g, "").replace(/```/g, "").trim();
      return JSON.parse(text);
    } catch (err) {
      console.warn(`Model ${modelName} request failed:`, err.message);
      lastError = err;
    }
  }
  throw lastError;
}

export const scanReceipt = action({
  args: {
    base64Image: v.string(),
    mimeType: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new ConvexError("Not authenticated");

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new ConvexError("GEMINI_API_KEY is not set in Convex environment variables.");

    const genAI = new GoogleGenerativeAI(apiKey);

    const prompt = `You are a receipt OCR engine for Indian small businesses. Read the receipt image
carefully and return STRICT JSON only (no markdown, no commentary) with EXACTLY:
{
  "vendorName": "string — shop/vendor name",
  "date": "number — Unix timestamp in milliseconds (convert from any format)",
  "gstin": "string — 15-character Indian GSTIN if visible, else empty",
  "totalAmount": number,
  "taxAmount": number,
  "lineItems": [{"description": "string", "quantity": number, "price": number}],
  "confidenceScore": number — 0 to 1
}
Extract EVERY purchased row separately; never merge rows or include subtotal/tax/total rows.
"price" is the per-unit rate; if only a line total is visible, price = line total, quantity = 1.
Plain numbers only — no currency symbols, no thousands separators.`;

    const imageParts = [
      {
        inlineData: {
          data: args.base64Image,
          mimeType: args.mimeType,
        },
      },
    ];

    try {
      return await generateWithFallback(genAI, [prompt, ...imageParts]);
    } catch (error) {
      console.error("Gemini Scan Error:", error);
      if (error && error.message && (error.message.includes("503") || error.message.includes("overloaded"))) {
        throw new ConvexError("Google Gemini API is currently experiencing high demand. Please try scanning again in a minute.");
      }
      throw new ConvexError("Failed to scan receipt: " + (error?.message || "Unknown error"));
    }
  },
});

export const translateItems = action({
  args: {
    items: v.array(v.string()),
    targetLanguage: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new ConvexError("Not authenticated");

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new ConvexError("GEMINI_API_KEY is not set in Convex environment variables.");

    const genAI = new GoogleGenerativeAI(apiKey);

    const prompt = `You are a professional translator for Indian business invoices. Translate each
line item below into ${args.targetLanguage}. Rules: keep brand/model names and
numbers unchanged; keep units natural (kg, meter, piece); return STRICT JSON
{"translations": [...]} with EXACTLY the same count and order as the input.
Input: ${JSON.stringify(args.items)}
Language map: hi=Hindi (Devanagari), gu=Gujarati, bn=Bengali, mr=Marathi, ta=Tamil, te=Telugu, kn=Kannada.`;

    try {
      return await generateWithFallback(genAI, prompt);
    } catch (error) {
      console.error("Gemini Translate Error:", error);
      throw new ConvexError("Failed to translate items: " + (error?.message || "Unknown error"));
    }
  },
});

export const generateReminder = action({
  args: {
    clientName: v.string(),
    invoiceNumber: v.string(),
    amount: v.number(),
    dueDate: v.number(),
    language: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new ConvexError("Not authenticated");

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new ConvexError("GEMINI_API_KEY is not set in Convex environment variables.");

    const genAI = new GoogleGenerativeAI(apiKey);

    const daysLate = Math.floor((Date.now() - args.dueDate) / (1000 * 60 * 60 * 24));
    let tone = "Friendly";
    if (daysLate > 7 && daysLate <= 30) tone = "Firm";
    else if (daysLate > 30) tone = "Formal Notice";

    const prompt = `You write payment reminder messages for an Indian small business owner. Write
ONE short WhatsApp-friendly reminder (4–6 lines) entirely in ${args.language}.
Context: client ${args.clientName}, invoice ${args.invoiceNumber}, amount Rs. ${args.amount} (Indian digit
grouping), due date ${new Date(args.dueDate).toLocaleDateString()}, ${daysLate} days overdue. Tone: ${tone}.
Keep invoice number and amount in digits. No subject line, no placeholders, no
English translation. Return STRICT JSON {"message": "..."}.`;

    try {
      return await generateWithFallback(genAI, prompt);
    } catch (error) {
      console.error("Gemini Reminder Error:", error);
      throw new ConvexError("Failed to generate reminder: " + (error?.message || "Unknown error"));
    }
  },
});
