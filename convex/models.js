import { action } from "./_generated/server";

export const listModels = action({
  args: {},
  handler: async (ctx) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error("GEMINI_API_KEY is not set.");
    
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
    if (!res.ok) throw new Error("Failed to fetch models: " + await res.text());
    
    const data = await res.json();
    return data.models.map(m => m.name);
  },
});
