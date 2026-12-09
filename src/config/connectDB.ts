import mongoose from "mongoose";
import { env } from './env.js';

async function connectDB() {
    try {
        const conn = await mongoose.connect(env.MONGODB_URI);
        console.log(`Connected to MongoDB: ${conn.connection.host}`);
    }
    catch (err) {
        console.error(`Connection to MongoDB failed!`)
        process.exit(1);
    }
}

export default connectDB;