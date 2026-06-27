// We define a 1MB chunk size. Adjust this based on kiosk memory constraints.
const CHUNK_SIZE = 1024 * 1024; 

/**
 * Splits a file buffer into an array of smaller buffer chunks.
 * @param {Buffer} fileBuffer - The raw file from the kiosk.
 * @returns {Buffer[]} Array of file chunks.
 */
export const splitIntoChunks = (fileBuffer) => {
    const chunks = [];
    let offset = 0;

    while (offset < fileBuffer.length) {
        const end = Math.min(offset + CHUNK_SIZE, fileBuffer.length);
        chunks.push(fileBuffer.subarray(offset, end));
        offset = end;
    }

    return chunks;
};

/**
 * Reconstitutes the original file from an array of decrypted chunks.
 * @param {Buffer[]} chunkBuffers - The decrypted chunks.
 * @returns {Buffer} The complete original file.
 */
export const reconstituteFile = (chunkBuffers) => {
    return Buffer.concat(chunkBuffers);
};