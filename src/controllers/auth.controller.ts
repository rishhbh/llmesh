import { googleClient } from '../config/google.js';
import { type Request, type Response, type NextFunction } from 'express';
import User from '../models/User.js';
import { hashToken } from '../utils/token.js';
import { env } from '../config/env.js';
import { generateAccessToken, generateRefreshToken } from '../utils/token.js';
import { clearAuthCookies } from '../utils/clearAuthCookies.js';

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

        generateAccessToken(user, res);
        const refreshToken = generateRefreshToken(user, res);

        user.refreshToken = hashToken(refreshToken);
        await user.save();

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
    } catch (error) {
        next(error);
    }
}

export const logout = async (req: Request, res: Response, next: NextFunction) => {
    await User.findById(req.user._id, {
        $unset: { refreshToken: 0 }
    });

    clearAuthCookies(res);

    return res.status(200).json({
        success: true,
        message: "Logged out successfully"
    });
};