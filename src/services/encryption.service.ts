import { randomBytes, createCipheriv, createDecipheriv } from "node:crypto";
import { env } from "../config/env.js";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;
const secretKey = env.SECRET_KEY;

export const encrypt = (apiKey: string) => {
    const iv = randomBytes(IV_LENGTH);
    const cipher = createCipheriv(ALGORITHM, secretKey, iv);

    const encryptedKey = Buffer.concat([
        cipher.update(apiKey, 'utf-8'),
        cipher.final()
    ]);

    const authTag = cipher.getAuthTag();

    return Buffer.concat([iv, authTag, encryptedKey]).toString('base64');
};

export const decrypt = (encryptedPayload: string) => {
    const data = Buffer.from(encryptedPayload, 'base64');

    const iv = data.subarray(0, IV_LENGTH);
    const authTag = data.subarray(IV_LENGTH, IV_LENGTH + 16);
    const ciphertext = data.subarray(IV_LENGTH + 16);

    const decipher = createDecipheriv(ALGORITHM, secretKey, iv);
    decipher.setAuthTag(authTag);

    const decrypted = Buffer.concat([
        decipher.update(ciphertext),
        decipher.final()
    ]);

    return decrypted.toString('utf-8');
};