import type { ErrorRequestHandler } from "express";
import { env } from "../config/env.js";

export const handleError: ErrorRequestHandler = (err, _req, res, _next) => {
    let statusCode = err.statusCode || err.status || 500;
    const message = err.message || "Internal server error";

    if (env.NODE_ENV === 'production' && statusCode === 500) {
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }

    return res.status(statusCode).json({
        success: false,
        message,
        ...(env.NODE_ENV !== "production" && err.stack
            ? { stack: err.stack }
            : {}
        )
    })
};