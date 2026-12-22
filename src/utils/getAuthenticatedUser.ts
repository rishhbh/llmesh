import type { Request } from "express";

export const getAuthenticatedUserId = (req: Request): string => {
    const userId = req.user?.id;

    if (!userId) {
        throw new Error("Unauthorized");
    }

    return userId;
};