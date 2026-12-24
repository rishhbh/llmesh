import express from 'express';
import { type Request, type Response } from "express";
import { handleError } from './middlewares/errorHandler.js';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import authRoutes from "./routes/auth.route.js";
import providerRoutes from "./routes/provider.route.js"
import morgan from 'morgan';

const app = express();

app.use(cors({
    origin: env.CLIENT_URL,
    credentials: true,
}));

app.use(morgan('dev'));
app.use(express.json({ limit: "10mb" }));
app.use(cookieParser());

app.get("/api/v1/health", (_req: Request, res: Response) => {
    res.status(200).json({
        status: "ok",
        service: "llmesh"
    });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/provider', providerRoutes);

app.use(handleError);

export default app;