import axios from 'axios';
import FormData from 'form-data';
import { config } from '../config/env.js';

/**
 * Uploads a buffer (encrypted chunk or JSON manifest) to IPFS.
 * @param {Buffer} buffer - The data to upload.
 * @returns {Promise<string>} The IPFS Content Identifier (CID).
 */
export const uploadToIPFS = async (buffer) => {
    try {
        const formData = new FormData();
        // IPFS expects the field name to be 'file'
        formData.append('file', buffer, 'chunk.bin'); 

        const response = await axios.post(`${config.ipfsApiUrl}/api/v0/add`, formData, {
            headers: formData.getHeaders(),
        });

        // The Kubo RPC API returns a JSON object with a 'Hash' property (the CID)
        return response.data.Hash; 
    } catch (error) {
        console.error('[IPFS Error] Failed to upload chunk:', error.message);
        throw new Error('IPFS Upload Failed');
    }
};

/**
 * Fetches a file from IPFS given its CID and returns it as a Buffer.
 * @param {string} cid - The IPFS Content Identifier.
 * @returns {Promise<Buffer>} The retrieved data buffer.
 */
export const fetchFromIPFS = async (cid) => {
    try {
        // Using the /api/v0/cat endpoint to read the file contents
        const response = await axios.post(`${config.ipfsApiUrl}/api/v0/cat?arg=${cid}`, null, {
            responseType: 'arraybuffer' // Crucial: tell axios to treat the response as binary data
        });

        return Buffer.from(response.data);
    } catch (error) {
        console.error(`[IPFS Error] Failed to fetch CID ${cid}:`, error.message);
        throw new Error('IPFS Fetch Failed');
    }
};

/**
 * Creates a JSON Manifest, converts it to a buffer, and uploads it to IPFS.
 * @param {Object} metadata - User ID, Document Type, Tags, etc.
 * @param {string[]} chunkCids - Ordered array of the encrypted chunk CIDs.
 * @returns {Promise<string>} The master Manifest CID.
 */
export const createAndUploadManifest = async (metadata, chunkCids) => {
    const manifest = {
        ownerId: metadata.ownerId,
        documentType: metadata.documentType,
        tags: metadata.tags || [],
        encryptionMethod: 'AES-256-GCM',
        chunkCount: chunkCids.length,
        chunks: chunkCids,
        createdAt: new Date().toISOString()
    };

    // Convert the JSON object to a Buffer for IPFS upload
    const manifestBuffer = Buffer.from(JSON.stringify(manifest));
    
    // Upload the manifest and return its master CID
    const manifestCid = await uploadToIPFS(manifestBuffer);
    
    console.log(`[IPFS] Manifest generated successfully. Master CID: ${manifestCid}`);
    return manifestCid;
};