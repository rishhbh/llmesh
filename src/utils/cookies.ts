import type { Response } from "express";

interface AuthTokens {
    accessToken: string,
    refreshToken: string
}

export const setAuthCookies = (res: Response, tokens: AuthTokens) => {
    res.cookie("refreshToken", tokens.refreshToken, {
        httpOnly: true,
        sameSite: "none",
        secure: true,
        maxAge: 30 * 24 * 60 * 60 * 1000
    });

    res.cookie("accessToken", tokens.accessToken, {
        httpOnly: true,
        sameSite: "none",
        secure: true,
        maxAge: 10 * 60 * 1000
    });
};