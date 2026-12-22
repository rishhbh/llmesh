import { z } from "zod";

export const providerSchema = z.object({
    provider: z.enum([
        "openai", 
        "anthropic", 
        "gemini", 
        "groq", 
        "xai", 
        "cerebras", 
        "mistral", 
        "deepseek", 
        "openrouter"
    ]),
    credential: z.string().trim().min(1, "API Key is required"),
    label: z.string().trim().min(1, 'Label is required').max(32)
});