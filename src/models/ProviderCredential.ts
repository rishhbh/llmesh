import { model, Schema } from 'mongoose';

const providerCredentialSchema = new Schema({
    userId: {
        type: Schema.ObjectId,
        required: true
    },
    provider: {
        type: String,
        enum: ["openai", "anthropic", "gemini", "groq", "xai", "cerebras", "mistral", "deepseek", "openrouter"],
        required: true,
    },
    encryptedKey: {
        type: String,
        required: true
    },
    label: {
        type: String
    },
    authTag: {
        type: String,
        required: true,
    },
    iv: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ["active", "disabled", "invalid"],
        default: "active"
    }
});

providerCredentialSchema.index({ userId: 1, provider: 1 });

export default model(
    "ProviderCredential",
    providerCredentialSchema
);