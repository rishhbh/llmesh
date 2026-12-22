import { googleClient } from '../config/google.js';
import { type Request, type Response, type NextFunction } from 'express';
import User from '../models/User.js';
import { hashToken } from '../utils/token.js';
import { env } from '../config/env.js';
import { generateAccessToken, generateRefreshToken } from '../utils/token.js';
import { clearAuthCookies } from '../utils/clearAuthCookies.js';
import { verifyRefreshToken } from '../utils/token.js';
import { setAuthCookies } from '../utils/cookies.js';
import type { RequestHandler } from 'express';

type GoogleAuthBody = {
    credential: string
}

export const googleLogin = async (
    req: Request<{}, {}, GoogleAuthBody>,
    res: Response,
    next: NextFunction
) => {
    try {
        const { credential } = req.body;

        if (!credential) {
            return res.status(400).json({
                success: false,
                message: "Google credential is required"
            });
        }

        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: env.GOOGLE_CLIENT_ID
        });

        const payload = ticket.getPayload();

        if (!payload?.sub || !payload.email || !payload.name || payload.email_verified !== true) {
            return res.status(401).json({
                success: false,
                message: "Invalid Google account"
            });
        }

        let user = await User.findOne({
            googleId: payload.sub
        });

        if (!user) {
            const userData = {
                googleId: payload.sub,
                name: payload.name,
                email: payload.email,
                emailVerified: payload.email_verified,
                ...(payload.picture ? { picture: payload.picture } : {})
            }

            user = await User.create(userData);
        } else {
            if (!user.googleId) {
                user.googleId = payload.sub
            }
        }

        const accessToken = generateAccessToken(user);
        const refreshToken = generateRefreshToken(user);

        user.refreshToken = hashToken(refreshToken);
        
        await user.save();

        setAuthCookies(res, {
            accessToken,
            refreshToken
        });

        return res.status(200).json({
            success: true,
            message: "Logged in successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                picture: user.picture
            }
        });
    } catch (err) {
        next(err);
    }
};

export const getUser = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user?.id) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
        }

        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                picture: user.picture
            }
        });

    } catch (err) {
        next(err);
    }
};

export const logout = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user?.id) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
        }

        await User.findByIdAndUpdate(
            req.user.id,
            {
                $unset: { refreshToken: 0 }
            }
        );

        clearAuthCookies(res);

        return res.status(200).json({
            success: true,
            message: "Logged out successfully"
        });
    } catch (err) {
        next(err);
    }
};

export const refresh: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { refreshToken } = req.cookies ?? {};

        if (!refreshToken) {
            clearAuthCookies(res);

            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
        }

        let payload;
        try {
            payload = verifyRefreshToken(refreshToken);
        } catch (jwtErr) {
            clearAuthCookies(res);

            return res.status(401).json({
                success: false,
                message: "Unauthorized or expired refresh token",
            });
        }

        if (typeof payload === "string" || typeof payload.id !== "string") {
            clearAuthCookies(res);

            return res.status(401).json({
                success: false,
                message: "Unauthorized or expired refresh token",
            });
        }

        const user = await User.findOne({ _id: payload.id }).select("+refreshToken");

        if (!user) {
            clearAuthCookies(res);

            return res.status(401).json({
                success: false,
                message: "Unauthorized or expired refresh token",
            });
        }

        if (user.refreshToken !== hashToken(refreshToken)) {
            clearAuthCookies(res);

            return res.status(401).json({
                success: false,
                message: "Unauthorized or expired refresh token",
            });
        }

        const newRefreshToken = generateRefreshToken(user);
        const newAccessToken = generateAccessToken(user);

        user.refreshToken = hashToken(newRefreshToken);

        await user.save();

        setAuthCookies(res, {
            accessToken: newAccessToken,
            refreshToken: newRefreshToken
        });

        return res.status(200).json({
            success: true,
        });

    } catch (err) {
        next(err);
    }
};