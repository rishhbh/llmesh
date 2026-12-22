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

export const updateSchema = z.object({
    credential: z.string().trim().min(1, "API Key is required"),
    label: z.string().trim().min(1, 'Label is required').max(32)
}).partial().refine(
    (data) => Object.keys(data).length > 0,
    { message: "At least one field must be provided" }
);