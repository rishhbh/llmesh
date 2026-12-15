import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        googleId: {
            type: String,
            required: true,
            unique: true
        },

        name: {
            type: String,
            required: true,
        },

        email: {
            type: String,
            unique: true,
            required: true,
            lowercase: true,
            trim: true
        },

        emailVerified: {
            type: Boolean,
            default: false,
        },

        picture: {
            type: String,
        },

        refreshToken: {
            type: String,
            select: false
        }
    },
    {
        timestamps: true,
    },
);

export default mongoose.model("User", userSchema);