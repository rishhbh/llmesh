import "dotenv/config";

const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
    throw new Error("MONGODB_URI is missing.");
}

export const env = {
    PORT: Number(process.env.PORT),
    MONGODB_URI: mongoUri
}