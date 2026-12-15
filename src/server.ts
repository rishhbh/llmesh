import { env } from "./config/env.js";
import connectDB from "./config/connectDB.js";
import app from "./app.js";
import mongoose from "mongoose";
import logger from "./config/logger.js";

try {
    await connectDB();
    const server = app.listen(env.PORT, () => { logger.info({ port: env.PORT }, `Server is Listening`) });

    server.on("error", (err) => {
        logger.error(
            { error: err },
            `HTTP server error`
        );
        process.exit(1);
    });

    const shutdown = (signal: string) => {
        logger.warn({ signal }, 'Initiating graceful shutdown...');
        server.close(async () => {
            await mongoose.disconnect();
            logger.info("MongoDB Disconnected.");
            process.exit(0);
        });
    }

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));

} catch (err) {
    logger.error(
        { error: err },
        `Server startup failed`
    );
    process.exit(1);
}