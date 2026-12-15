import { z } from 'zod';

export const loginSchema = z.object({
    credential: z.string().min(1, "Google credential is required")
});