import "dotenv/config";
import logger from "./logger.js";

const mongoUri = process.env.MONGODB_URI;
const clientId = process.env.GOOGLE_CLIENT_ID;
const refreshSecret = process.env.JWT_REFRESH_SECRET;
const accessSecret = process.env.JWT_ACCESS_SECRET;
const nodeEnv = process.env.NODE_ENV;
const encryptionBase64 = process.env.SECRET_KEY;
const clientUrl = process.env.CLIENT_URL;

if (!encryptionBase64) {
    logger.fatal("SECRET_KEY is missing.");
    process.exit(1);
}

const secretKey = Buffer.from(encryptionBase64, "base64");

if (secretKey.length !== 32) {
    logger.fatal("SECRET_KEY must be of 32 bytes.");
    process.exit(1);
}

if (!mongoUri) {
    logger.fatal("MONGODB_URI is missing.");
    process.exit(1);
}

if (!clientId) {
    logger.fatal("GOOGLE_CLIENT_ID is missing.");
    process.exit(1);
}

if (!refreshSecret) {
    logger.fatal("JWT_REFRESH_SECRET is missing.");
    process.exit(1);
}

if (!accessSecret) {
    logger.fatal("JWT_ACCESS_SECRET is missing.");
    process.exit(1);
}

if (!nodeEnv) {
    logger.fatal("NODE_ENV is missing.");
    process.exit(1);
}

if (!clientUrl) {
    logger.fatal("CLIENT_URL is missing.");
    process.exit(1);
}

export const env = {
    PORT: Number(process.env.PORT) || 11335,
    MONGODB_URI: mongoUri,
    GOOGLE_CLIENT_ID: clientId,
    JWT_ACCESS_SECRET: accessSecret,
    JWT_REFRESH_SECRET: refreshSecret,
    NODE_ENV: nodeEnv,
    SECRET_KEY: secretKey,
    CLIENT_URL: clientUrl
}