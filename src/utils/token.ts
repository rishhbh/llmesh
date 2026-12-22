import { Types } from "mongoose";
import { env } from "../config/env.js";
import jwt from "jsonwebtoken";
import { createHash } from "node:crypto";

interface User {
    _id: Types.ObjectId,
    googleId: string,
    name: string,
    email: string,
    emailVerified: boolean,
    picture?: string | null
}

export const generateRefreshToken = (user: User) => {
    return jwt.sign(
        { id: user._id, googleId: user.googleId },
        env.JWT_REFRESH_SECRET,
        { expiresIn: "30d" }
    );
};

export const generateAccessToken = (user: User) => {
    return jwt.sign(
        { id: user._id, googleId: user.googleId },
        env.JWT_ACCESS_SECRET,
        { expiresIn: "10m" }
    );
};

export const verifyAccessToken = (token: string) => {
    return jwt.verify(token, env.JWT_ACCESS_SECRET);
}

export const verifyRefreshToken = (token: string) => {
    return jwt.verify(token, env.JWT_REFRESH_SECRET);
}

export const hashToken = (token: string) => {
    return createHash("sha256").update(token).digest("hex");
}