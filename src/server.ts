import { env } from "./config/env.js";
import connectDB from "./config/connectDB.js";
import app from "./app.js";
import mongoose from "mongoose";

try {
    await connectDB();
    const server = app.listen(env.PORT, () => { console.log(`Listening on PORT ${env.PORT}`) });
    
    server.on("error", (err) => {
        console.error(`HTTP server error: ${err}`);
        process.exit(1);
    });

    const shutdown = (signal: string) => {
        console.log(`Received ${signal}. Initiating graceful shutdown...`);
        server.close(async () => {
            await mongoose.disconnect();
            console.log("MongoDB Disconnected.");
            process.exit(0);
        });
    }

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));

} catch (err) {
    console.error(`Server startup failed: ${err}`);
    process.exit(1);
}
