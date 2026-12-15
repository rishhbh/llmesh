import mongoose from "mongoose";
import { env } from './env.js';
import logger from "./logger.js";

async function connectDB() {
    try {
        const conn = await mongoose.connect(env.MONGODB_URI);
        logger.info(
            { host: conn.connection.host, db: conn.connection.name },
            'Connected to MongoDB'
        );
    }
    catch (err) {
        logger.error(
            { error: err },
            'MongoDB Connection Failed'
        );
        process.exit(1);
    }
}

export default connectDB;