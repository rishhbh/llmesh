import ProviderCredential from "../models/ProviderCredential.js";
import type { Request, Response, NextFunction } from "express";
import User from "../models/User.js";
import { encrypt } from "../services/encryption.service.js";
import { getAuthenticatedUserId } from "../utils/getAuthenticatedUser.js";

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

export const getCredentials = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const userId = req.user?.id;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
        }

        const credentials = await ProviderCredential.find({ userId })
            .select("-__v -userId -encryptedKey");

        return res.status(200).json({
            success: true,
            count: credentials.length,
            credentials
        });

    } catch (err) {
        next(err);
    }
};

export const deleteCredentials = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const userId = getAuthenticatedUserId(req);

        const credential = await ProviderCredential.findOneAndDelete({
            _id: req.params.id,
            userId
        });

        if (!credential) {
            return res.status(404).json({
                success: false,
                message: "Credential not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Credential deleted successfully."
        });
    } catch (err) {
        next(err);
    }
};