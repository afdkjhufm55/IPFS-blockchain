import { Document } from '../models/Document.js';

/**
 * Saves document metadata to the high-speed index.
 * @param {Object} metadata - The document details (ownerId, documentType, tags).
 * @param {string} manifestCid - The master IPFS CID for the document's manifest.
 * @returns {Promise<Object>} The saved database document.
 */
export const saveDocumentMetadata = async (metadata, manifestCid) => {
    try {
        const newDoc = new Document({
            ownerId: metadata.ownerId,
            documentType: metadata.documentType,
            tags: metadata.tags || [],
            manifestCid: manifestCid
        });

        const savedDoc = await newDoc.save();
        console.log(`[MongoDB] Metadata saved for Manifest CID: ${manifestCid}`);
        return savedDoc;
    } catch (error) {
        console.error('[MongoDB Error] Failed to save metadata:', error.message);
        throw new Error('Database Save Failed');
    }
};

/**
 * Retrieves all document metadata for a specific user.
 * @param {string} ownerId - The unique identifier of the user (e.g., citizen ID or wallet address).
 * @returns {Promise<Array>} List of document metadata objects.
 */
export const getDocumentsByOwner = async (ownerId) => {
    try {
        // Exclude the internal MongoDB __v and _id fields for a cleaner API response
        const documents = await Document.find({ ownerId }).select('-_id -__v').lean();
        return documents;
    } catch (error) {
        console.error(`[MongoDB Error] Failed to fetch documents for owner ${ownerId}:`, error.message);
        throw new Error('Database Query Failed');
    }
};