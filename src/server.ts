import "dotenv/config";
import express from 'express';
import { type Request, type Response } from "express";

const app = express();

const PORT: number = Number(process.env.PORT) || 3000;

app.get("/", (_req: Request, res: Response) => {
    res.status(200).json({
        status: "ok",
        service: "llmesh"
    });
});

app.listen(PORT, () => {
    console.log(`Server is listening at PORT ${PORT}`);
});