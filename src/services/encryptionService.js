import crypto from 'crypto';
import { config } from '../config/env.js';

const ALGORITHM = 'aes-256-gcm';
const SECRET_KEY = Buffer.from(config.encryptionSecret, 'hex');

/**
 * Encrypts a single file chunk using AES-256-GCM.
 * @param {Buffer} chunkBuffer - The raw file chunk.
 * @returns {Buffer} The encrypted payload containing [IV + AuthTag + Ciphertext].
 */
export const encryptChunk = (chunkBuffer) => {
    // GCM standard IV size is 12 bytes
    const iv = crypto.randomBytes(12); 
    const cipher = crypto.createCipheriv(ALGORITHM, SECRET_KEY, iv);

    let encrypted = cipher.update(chunkBuffer);
    encrypted = Buffer.concat([encrypted, cipher.final()]);
    
    // 16-byte authentication tag for integrity verification
    const authTag = cipher.getAuthTag(); 

    // Package it all together for easy IPFS storage
    return Buffer.concat([iv, authTag, encrypted]);
};

/**
 * Decrypts an AES-256-GCM encrypted chunk.
 * @param {Buffer} encryptedPayload - The buffer retrieved from IPFS.
 * @returns {Buffer} The decrypted raw chunk.
 */
export const decryptChunk = (encryptedPayload) => {
    // Extract the components based on our packing structure
    const iv = encryptedPayload.subarray(0, 12);
    const authTag = encryptedPayload.subarray(12, 28);
    const encryptedData = encryptedPayload.subarray(28);

    const decipher = crypto.createDecipheriv(ALGORITHM, SECRET_KEY, iv);
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(encryptedData);
    decrypted = Buffer.concat([decrypted, decipher.final()]);

    return decrypted;
};