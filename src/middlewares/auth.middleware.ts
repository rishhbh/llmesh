import { verifyAccessToken } from "../utils/token.js";
import type { Response, Request, NextFunction } from "express";

export const authenticate = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const accessToken =
            req.cookies?.accessToken ||
            req.headers?.authorization?.split(" ")[1];

        if (!accessToken) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
        }

        const payload = verifyAccessToken(accessToken);

        if (typeof payload === "string" || typeof payload.id !== "string") {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired access token",
            });
        }

        req.user = {
            id: payload.id,
        }

        next();

    } catch (err) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired access token"
        });
    }
};