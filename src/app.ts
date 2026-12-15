import express from 'express';
import { type Request, type Response } from "express";
import authRoutes from "./routes/authRoutes.js";
import { handleError } from './middlewares/errorHandler.js';

const app = express();

app.use(express.json({ limit: "10mb" }));

app.get("/api/v1/health", (_req: Request, res: Response) => {
    res.status(200).json({
        status: "ok",
        service: "llmesh"
    });
});

app.use('/api/v1/auth', authRoutes);

app.use(handleError);

export default app;