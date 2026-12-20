import User from "../models/User.js";
import { verifyAccessToken } from "../utils/token.js";
import type { Response, Request, NextFunction } from "express";

export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
    const extractedToken = verifyAccessToken()
}