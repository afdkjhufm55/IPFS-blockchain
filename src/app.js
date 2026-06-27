import express from 'express';
import cors from 'cors';
import fs from 'fs';
import mongoose from 'mongoose';
import { config } from './config/env.js';
import documentRoutes from './routes/documentRoutes.js';

const app = express();

// Ensure the temporary uploads directory exists
if (!fs.existsSync('uploads')) {
    fs.mkdirSync('uploads');
}

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/documents', documentRoutes);

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('📦 Connected to MongoDB successfully!'))
    .catch((err) => console.error('MongoDB connection error:', err));

// Start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 API Server running on http://localhost:${PORT}`);
});