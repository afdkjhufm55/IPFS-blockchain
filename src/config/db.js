import mongoose from 'mongoose';
import { config } from './env.js';

/**
 * Establishes a connection to the MongoDB database.
 */
export const connectDB = async () => {
    try {
        mongoose.set('strictQuery', true);
        await mongoose.connect(config.mongoUri);
        console.log('[MongoDB] Connected successfully to off-chain index.');
    } catch (error) {
        console.error('[MongoDB Error] Database connection failed:', error.message);
        // If the DB fails to connect, the backend cannot function properly.
        process.exit(1); 
    }
};