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
        required: true,
        select: false
    },
    label: {
        type: String
    },
    status: {
        type: String,
        enum: ["active", "disabled", "invalid"],
        default: "active"
    }
},
    {
        timestamps: true
    }
);

providerCredentialSchema.index({ userId: 1, provider: 1 });

export default model(
    "ProviderCredential",
    providerCredentialSchema
);