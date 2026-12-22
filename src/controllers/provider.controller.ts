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
        const userId = getAuthenticatedUserId(req);
        
        const { credential, provider, label } = req.body;
        const encryptedKey = encrypt(credential);

        const newProvider = await ProviderCredential.create({
            userId,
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
        const userId = getAuthenticatedUserId(req);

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

export const getCredential = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const userId = getAuthenticatedUserId(req);

        const credential = await ProviderCredential.findOne({
            _id: req.params.id,
            userId
        }).select("-__v -encryptedKey -userId");

        if (!credential) {
            return res.status(404).json({
                success: false,
                message: "Credential not found"
            });
        }

        return res.status(200).json({
            success: true,
            credential
        });
    } catch (err) {
        next(err);
    }
};

export const updateCredentials = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const userId = getAuthenticatedUserId(req);
        const { credentials, label } = req.body;

        const credential = await ProviderCredential.findOne({
            _id: req.params.id,
            userId
        });

        if (!credential) {
            return res.status(404).json({
                success: false,
                message: "Credential not found"
            });
        }

        credential.encryptedKey = encrypt(credentials);
        credential.label = label;

        await credential.save();
        
        return res.status(200).json({
            success: true,
            message: "Updated credential successfully."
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