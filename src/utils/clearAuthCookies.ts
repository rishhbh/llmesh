import type { Response } from "express";
import type { CookieOptions } from "express";

export const clearAuthCookies = (res: Response) => {
    const options: CookieOptions = {
        httpOnly: true,
        secure: true, 
        sameSite: 'none',
        path: '/'
    }

    res.clearCookie("accessToken", options);
    res.clearCookie("refreshToken", options);
};