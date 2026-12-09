import express from 'express';
import { type Request, type Response } from "express";

const app = express();

app.get("/", (_req: Request, res: Response) => {
    res.status(200).json({
        status: "ok",
        service: "llmesh"
    });
});

export default app;