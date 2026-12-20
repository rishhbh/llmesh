import { Types } from "mongoose";
import type { Response } from "express";
import { env } from "../config/env.js";
import jwt from "jsonwebtoken";
import { createHash } from "node:crypto";
import type { IncomingHttpHeaders } from "node:http";


interface User {
    _id: Types.ObjectId,
    googleId: string,
    name: string,
    email: string,
    emailVerified: boolean,
    picture?: string | null
}

export const generateRefreshToken = (user: User, res: Response) => {
    const token = jwt.sign(
        { id: user._id, googleId: user.googleId },
        env.JWT_REFRESH_SECRET,
        { expiresIn: "30d" }
    );

    res.cookie("refreshToken", token, {
        httpOnly: true,
        sameSite: "none",
        secure: true,
        maxAge: 24 * 60 * 60 * 1000 * 30
    });

    return token;
};

export const generateAccessToken = (user: User, res: Response) => {
    const token = jwt.sign(
        { id: user._id, googleId: user.googleId },
        env.JWT_ACCESS_SECRET,
        { expiresIn: "10m" }
    );

    res.cookie("accessToken", token, {
        httpOnly: true,
        sameSite: "none",
        secure: true,
        maxAge: 10 * 60 * 1000
    });

    return token;
}

export const verifyAccessToken = (token: string) => {
    return jwt.verify(token, env.JWT_ACCESS_SECRET);
}

export const verifyRefreshToken = (token: string) => {
    return jwt.verify(token, env.JWT_REFRESH_SECRET);
}

export const extractTokenFromReq = (headers: IncomingHttpHeaders) => {
    const authHeader = headers.get("")
}

export const hashToken = (token: string) => {
    return createHash("sha256").update(token).digest("hex");
}