import ProviderCredential from "../models/ProviderCredential.js";
import type { Request, Response, NextFunction } from "express";
import User from "../models/User.js";
import { encrypt } from "../services/encryption.service.js";

export const addCredential = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const user = await User.findById(req.user?.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const { credential, provider, label } = req.body;
        const encryptedKey = encrypt(credential);

        const newProvider = await ProviderCredential.create({
            userId: user._id,
            provider,
            label,
            encryptedKey,
            status: "active"
        });

        return res.status(201).json({
            success: true,
            message: "Provider created successfully",
            data: {
                id: newProvider._id,
                provider: newProvider.provider,
                label: newProvider.label,
                status: newProvider.status,
                createdAt: newProvider.createdAt
            }
        });

    } catch (err) {
        next(err);
    }
};